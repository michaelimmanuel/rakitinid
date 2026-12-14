"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, RotateCcw, UserRound, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import type { Build } from "@/lib/advisor";

type Msg = { role: "user" | "assistant"; text: string; build?: Build };

const starters = ["Gaming PC, budget 17 juta", "Editing PC around 25 juta", "PC kantor 8 juta", "Which ready-to-ship PC fits 12 juta?"];
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";
const WA = "6281381024919";
// cut corners for the HUD look (top-left and bottom-right)
const cut = (px: number) => ({ clipPath: `polygon(${px}px 0, 100% 0, 100% calc(100% - ${px}px), calc(100% - ${px}px) 100%, 0 100%, 0 ${px}px)` });

// Other parts of the page (the hero link) dispatch this to open the chat.
export const openAdvisor = () => window.dispatchEvent(new Event("advisor:open"));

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

function BuildCard({ build, onLoad }: { build: Build; onLoad: () => void }) {
    return (
        <div className="mt-3 rounded-xl border border-rakitin-orange/40 bg-rakitin-bg p-4">
            <p className="font-semibold">{build.title}</p>
            <dl className="mt-3 divide-y divide-white/10 text-sm">
                {build.parts.map((p) => (
                    <div key={p.slot} className="grid grid-cols-[5rem_1fr_auto] gap-3 py-1.5">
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
                <button type="button" onClick={() => { loadIntoBuilder(build); onLoad(); }} className={`rounded-full bg-rakitin-orange px-4 py-2 text-sm font-semibold text-rakitin-bg transition-colors hover:bg-white ${focus}`}>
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
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Msg[]>([]);
    const [responseId, setResponseId] = useState<string | null>(null);
    const [draft, setDraft] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const log = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const launcher = useRef<HTMLButtonElement>(null);
    const [atBuilder, setAtBuilder] = useState(false);

    useEffect(() => {
        log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
    }, [messages, busy, open]);

    // opened on purpose: move focus into the chat (an automatic open must not steal it mid-scroll)
    function openAndFocus() {
        sessionStorage.setItem("advisor:shown", "1");
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
    }

    function close() {
        setOpen(false);
        requestAnimationFrame(() => launcher.current?.focus());
    }

    useEffect(() => {
        window.addEventListener("advisor:open", openAndFocus);
        return () => window.removeEventListener("advisor:open", openAndFocus);
    }, []);

    // the launcher only shows while the PC builder is on screen; the chat also pops up by itself the first time per visit
    useEffect(() => {
        const builder = document.getElementById("pcBuilder");
        if (!builder) return;
        const io = new IntersectionObserver(
            ([e]) => {
                setAtBuilder(e.isIntersecting);
                if (!e.isIntersecting || sessionStorage.getItem("advisor:shown")) return;
                sessionStorage.setItem("advisor:shown", "1");
                setOpen(true);
            },
            { rootMargin: "0px 0px -40% 0px" },
        );
        io.observe(builder);
        return () => io.disconnect();
    }, []);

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

    if (!open)
        return (
            <button
                ref={launcher}
                type="button"
                onClick={openAndFocus}
                aria-label="Open the PC advisor: sini gw bantu milih"
                className={`group fixed right-4 top-20 z-50 flex items-center transition-[opacity,transform,visibility,filter] duration-500 ease-expo hover:drop-shadow-[0_0_14px_rgba(244,113,51,0.55)] motion-reduce:translate-x-0 lg:right-10 ${atBuilder ? "" : "invisible translate-x-8 opacity-0"} ${focus}`}
            >
                {/* speech bubble: orange 1px frame around a dark plate, both with cut corners */}
                <span aria-hidden="true" className="bg-rakitin-orange/70 p-px transition-colors duration-150 group-hover:bg-white" style={cut(10)}>
                    <span className="flex flex-col bg-rakitin-bg px-3.5 py-2 text-left" style={cut(10)}>
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-rakitin-orange">{"// pc_advisor"}</span>
                        <span className="font-mono text-sm text-white transition-[text-shadow] duration-150 group-hover:[text-shadow:-2px_0_#f47133,2px_0_rgba(255,255,255,0.35)]">
                            sini gw bantu milih
                            <span className="ml-1 inline-block h-3.5 w-[7px] translate-y-0.5 animate-pulse bg-rakitin-orange motion-reduce:animate-none" />
                        </span>
                    </span>
                </span>
                <span aria-hidden="true" className="h-3 w-2 bg-rakitin-orange/70 transition-colors duration-150 [clip-path:polygon(0_0,100%_50%,0_100%)] group-hover:bg-white" />

                {/* avatar chip */}
                <span aria-hidden="true" className="relative ml-1.5 grid h-14 w-14 place-items-center overflow-hidden bg-rakitin-orange text-rakitin-bg transition-transform duration-150 group-hover:-translate-y-0.5" style={cut(12)}>
                    <UserRound className="h-7 w-7" strokeWidth={2.25} />
                    <span className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(12,11,10,0.18)_0_1px,transparent_1px_3px)]" />
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 bg-rakitin-bg">
                        <span className="absolute inset-0 animate-ping bg-rakitin-bg motion-reduce:animate-none" />
                    </span>
                </span>
            </button>
        );

    return (
        <div
            role="dialog"
            aria-label="PC advisor"
            onKeyDown={(e) => e.key === "Escape" && close()}
            className="fixed right-3 top-20 z-[60] flex h-[min(40rem,calc(100dvh-6rem))] w-[min(26rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-white/15 bg-rakitin-blue text-white shadow-2xl animate-in fade-in slide-in-from-top-4 motion-reduce:animate-none lg:right-10"
        >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
                <div>
                    <p className="font-semibold">PC advisor</p>
                    <p className="text-xs text-white/50">Picks compatible parts from our catalog, at our real prices.</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                    {messages.length > 0 && (
                        <button type="button" onClick={reset} className={`flex items-center gap-1.5 rounded text-sm text-white/60 hover:text-white ${focus}`}>
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> New chat
                        </button>
                    )}
                    <button type="button" onClick={close} aria-label="Close the PC advisor" className={`rounded p-1 text-white/60 hover:text-white ${focus}`}>
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <div ref={log} role="log" aria-live="polite" aria-label="Conversation with the PC advisor" className="flex-1 space-y-4 overflow-y-auto p-4">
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
                        <div key={i}>
                            <p className="whitespace-pre-line leading-relaxed text-white/85">{m.text}</p>
                            {m.build && <BuildCard build={m.build} onLoad={() => setOpen(false)} />}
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
                        ref={input}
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
            <p className="px-4 pb-3 text-xs text-white/40">Stock and final prices are confirmed on WhatsApp. Chats are processed by a third-party AI service.</p>
        </div>
    );
}
