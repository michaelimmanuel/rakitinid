"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import type { Build } from "@/lib/advisor";
import SectionHead from "./section-head";

type Msg = { role: "user" | "assistant"; text: string; build?: Build };

const starters = ["Gaming PC, budget 17 juta", "Editing PC around 25 juta", "PC kantor 8 juta", "Which ready-to-ship PC fits 12 juta?"];
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";
const WA = "6281381024919";

// PcBuilder listens for this and replaces its selection with the build's parts.
function loadIntoBuilder(build: Build) {
    const detail = Object.fromEntries(build.parts.map((p) => [p.slot, { name: p.name, price: p.price, socket_type_id: p.socket_type_id }]));
    window.dispatchEvent(new CustomEvent("advisor:load", { detail }));
    document.getElementById("pcBuilder")?.scrollIntoView({ behavior: "smooth" });
}

function whatsappLink(build: Build) {
    const lines = build.parts.map((p) => `- ${p.slot}: ${p.name} (${rp(p.price)})`).join("\n");
    const text = `Halo, saya mau konsultasi build dari PC advisor:\n${build.title}\n${lines}\nTotal: ${rp(build.total)}`;
    return `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
}

function BuildCard({ build }: { build: Build }) {
    return (
        <div className="mt-3 rounded-xl border border-rakitin-orange/40 bg-rakitin-bg p-4">
            <p className="font-semibold">{build.title}</p>
            <dl className="mt-3 divide-y divide-white/10 text-sm">
                {build.parts.map((p) => (
                    <div key={p.slot} className="grid grid-cols-[6rem_1fr_auto] gap-3 py-1.5">
                        <dt className="font-mono text-xs uppercase tracking-[0.06em] text-white/45">{p.slot}</dt>
                        <dd className="text-white/85">{p.name}</dd>
                        <dd className="text-right font-mono tabular-nums text-white/70">{p.price.toLocaleString("id-ID")}</dd>
                    </div>
                ))}
            </dl>
            <div className="mt-3 flex items-baseline justify-between border-t border-white/15 pt-3">
                <span className="text-white/60">Total</span>
                <span className="font-mono text-lg tabular-nums">{rp(build.total)}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => loadIntoBuilder(build)} className={`rounded-full bg-rakitin-orange px-4 py-2 text-sm font-semibold text-rakitin-bg transition-colors hover:bg-white ${focus}`}>
                    Load into builder
                </button>
                <a href={whatsappLink(build)} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-white ${focus}`}>
                    <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                    Send on WhatsApp
                </a>
            </div>
        </div>
    );
}

export default function Advisor() {
    const [messages, setMessages] = useState<Msg[]>([]);
    const [responseId, setResponseId] = useState<string | null>(null);
    const [draft, setDraft] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const log = useRef<HTMLDivElement>(null);

    useEffect(() => {
        log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
    }, [messages, busy]);

    async function send(text: string) {
        const message = text.trim();
        if (!message || busy) return;
        setDraft("");
        setError(null);
        setBusy(true);
        setMessages((m) => [...m, { role: "user", text: message }]);
        try {
            const res = await fetch("/api/advisor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message, previousResponseId: responseId }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (res.status === 410) setResponseId(null);
                throw new Error(data.error || "Something went wrong. Try again.");
            }
            setResponseId(data.responseId);
            setMessages((m) => [...m, { role: "assistant", text: data.reply, build: data.build }]);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
        } finally {
            setBusy(false);
        }
    }

    const reset = () => { setMessages([]); setResponseId(null); setError(null); };

    return (
        <div className="mx-auto max-w-[1600px] px-5 py-24 lg:px-10 lg:py-32">
            <SectionHead
                eyebrow="PC advisor"
                title={<>Just tell us<br />your budget.</>}
                intro="Say what the PC is for and how much you want to spend. The advisor picks compatible parts from our catalog, with our real prices."
            />

            <div className="mt-12 grid gap-8 lg:grid-cols-12">
                <div className="flex min-h-[28rem] flex-col overflow-hidden rounded-2xl border border-white/10 bg-rakitin-blue/40 lg:col-span-8">
                    <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                        <p className="font-mono text-xs uppercase tracking-[0.1em] text-white/50">Rakitinlah.id advisor</p>
                        {messages.length > 0 && (
                            <button type="button" onClick={reset} className={`flex items-center gap-1.5 rounded text-sm text-white/60 hover:text-white ${focus}`}>
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> New chat
                            </button>
                        )}
                    </div>

                    <div ref={log} role="log" aria-live="polite" aria-label="Conversation with the PC advisor" className="max-h-[36rem] flex-1 space-y-4 overflow-y-auto p-5">
                        {messages.length === 0 && (
                            <div>
                                <p className="text-white/70">Hi! What&apos;s the PC for, and what&apos;s your budget? Pick one to start, or type your own.</p>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {starters.map((s) => (
                                        <button key={s} type="button" onClick={() => send(s)} className={`rounded-full border border-white/20 px-4 py-2 text-sm text-white/80 transition-colors hover:border-rakitin-orange hover:text-white ${focus}`}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {messages.map((m, i) =>
                            m.role === "user" ? (
                                <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-rakitin-orange px-4 py-2.5 text-rakitin-bg">{m.text}</p>
                            ) : (
                                <div key={i} className="max-w-[92%]">
                                    <p className="whitespace-pre-line leading-relaxed text-white/85">{m.text}</p>
                                    {m.build && <BuildCard build={m.build} />}
                                </div>
                            ),
                        )}
                        {busy && (
                            <p className="flex items-center gap-2 text-sm text-white/50">
                                <span className="flex gap-1" aria-hidden="true">
                                    {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-pulse rounded-full bg-rakitin-orange" style={{ animationDelay: `${d * 150}ms` }} />)}
                                </span>
                                Checking parts and prices…
                            </p>
                        )}
                        {error && <p role="alert" className="rounded-lg bg-rakitin-orange/15 px-4 py-3 text-sm">{error}</p>}
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex gap-2 border-t border-white/10 p-3">
                        <label className="flex-1">
                            <span className="sr-only">Message the PC advisor</span>
                            <input
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                maxLength={1000}
                                placeholder="e.g. I only have 17 juta, mostly for gaming"
                                className={`w-full rounded-full border border-white/15 bg-rakitin-bg px-4 py-3 text-white placeholder:text-white/35 ${focus}`}
                            />
                        </label>
                        <button type="submit" disabled={busy || !draft.trim()} aria-label="Send" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rakitin-orange text-rakitin-bg transition-colors hover:bg-white disabled:opacity-40 disabled:hover:bg-rakitin-orange ${focus}`}>
                            <ArrowUp className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </form>
                </div>

                <ul className="space-y-6 text-white/70 lg:col-span-4">
                    {[
                        ["Real parts, real prices", "Every part comes from our catalog, and the total is added up by our system, not guessed."],
                        ["Parts that fit together", "Socket, memory type and case size are checked before a build is shown."],
                        ["Then it's yours to tweak", "Load the build into the builder below to swap parts, or send it to us on WhatsApp."],
                    ].map(([t, d]) => (
                        <li key={t} className="border-t border-white/15 pt-4">
                            <p className="font-semibold text-white">{t}</p>
                            <p className="mt-1">{d}</p>
                        </li>
                    ))}
                    <li className="text-sm text-white/45">Stock and final prices are confirmed on WhatsApp. Chats are processed by a third-party AI service.</li>
                </ul>
            </div>
        </div>
    );
}
