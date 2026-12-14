import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import OpenAI from "openai";
import { INSTRUCTIONS, runTool, tools, type Build } from "@/lib/advisor";

// Public endpoint for the PC advisor chat on the landing page (allowlisted in proxy.ts).
export const maxDuration = 60;

const prisma = new PrismaClient();
const MODEL = "gpt-6-luna";
const MAX_STEPS = 10; // model calls per customer message, so a confused tool loop can't run up the bill
const MAX_MESSAGE = 1000;

// shortcut: per-instance memory, so limits reset on cold starts and aren't shared between instances;
// add a Vercel Firewall rate-limit rule on /api/advisor for a real limit
const hits = new Map<string, number[]>();
const LIMIT = 20, WINDOW_MS = 10 * 60_000;
function limited(ip: string) {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > LIMIT;
}

export async function POST(req: Request) {
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: "The advisor isn't set up yet." }, { status: 503 });

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    if (limited(ip)) return NextResponse.json({ error: "Too many messages. Try again in a few minutes, or chat with us on WhatsApp." }, { status: 429 });

    const body = await req.json().catch(() => null);
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const previous = body?.previousResponseId;
    if (!message || message.length > MAX_MESSAGE) return NextResponse.json({ error: `Send a message of 1 to ${MAX_MESSAGE} characters.` }, { status: 400 });
    if (previous != null && (typeof previous !== "string" || !/^resp_[A-Za-z0-9_-]{1,200}$/.test(previous)))
        return NextResponse.json({ error: "Invalid conversation id." }, { status: 400 });

    const openai = new OpenAI();
    let build: Build | undefined;
    let input: OpenAI.Responses.ResponseInput = [{ role: "user", content: message }];
    let previousId: string | undefined = previous ?? undefined;

    try {
        for (let step = 0; step < MAX_STEPS; step++) {
            // OpenAI stores the conversation (store: true), so each turn only sends what's new
            const response = await openai.responses.create({
                model: MODEL,
                instructions: INSTRUCTIONS,
                tools,
                // last step: no more tools, so the model has to answer (and a build that already passed still gets shown)
                tool_choice: step === MAX_STEPS - 1 ? "none" : "auto",
                input,
                previous_response_id: previousId,
                store: true,
                reasoning: { effort: "low" },
                max_output_tokens: 4000,
            });
            const calls = response.output.filter((o): o is OpenAI.Responses.ResponseFunctionToolCall => o.type === "function_call");
            if (calls.length === 0) {
                return NextResponse.json({ reply: response.output_text, responseId: response.id, build });
            }
            input = await Promise.all(
                calls.map(async (c) => {
                    const result = await runTool(prisma, c.name, c.arguments);
                    if (result.build) build = result.build;
                    return { type: "function_call_output" as const, call_id: c.call_id, output: result.output };
                }),
            );
            previousId = response.id;
        }
        return NextResponse.json({ error: "That took too many steps. Try asking a simpler question." }, { status: 502 });
    } catch (error) {
        if (error instanceof OpenAI.RateLimitError) return NextResponse.json({ error: "The advisor is busy right now. Try again in a minute." }, { status: 503 });
        if (error instanceof OpenAI.NotFoundError) return NextResponse.json({ error: "This conversation expired. Start a new one." }, { status: 410 });
        console.error("Advisor error:", error);
        return NextResponse.json({ error: "The advisor hit a problem. Try again, or chat with us on WhatsApp." }, { status: 502 });
    }
}
