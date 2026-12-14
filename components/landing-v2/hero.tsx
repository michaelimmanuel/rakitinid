"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { openAdvisor } from "./advisor";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { parts, activeAt, clamp, EXPLODE_END, INTRO_END } from "./pc-parts";
import { useReducedMotion } from "./motion";

// three.js only loads in the browser, after the headline has painted
const PcScene = dynamic(() => import("./pc-scene"), { ssr: false });

const facts = [
    { label: "Open", value: "Thu–Tue, 11:00–20:00" },
    { label: "Store", value: "Gading Serpong, Tangerang" },
    { label: "Every build", value: "Windows 11 Pro pre-installed" },
];

const btn = "rounded-full px-6 py-3 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const pad = (n: number) => String(n).padStart(2, "0");

export default function Hero() {
    const still = useReducedMotion();
    const track = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const intro = useRef<HTMLDivElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const hint = useRef<HTMLParagraphElement>(null);
    const progress = useRef(0);
    const [active, setActive] = useState(-1);
    const last = useRef(-1);
    const [dir, setDir] = useState(1);
    const [onScreen, setOnScreen] = useState(true);

    useEffect(() => {
        if (still) {
            progress.current = EXPLODE_END; // no scroll story: show the parts already apart
            return;
        }
        gsap.registerPlugin(ScrollTrigger);
        // writes straight to the DOM on every scroll tick; React only re-renders when the part changes
        const apply = (p: number) => {
            progress.current = p;
            const fadeOut = clamp(p / INTRO_END);
            const fadeIn = clamp((p - (EXPLODE_END - 0.05)) / 0.05);
            if (intro.current) {
                intro.current.style.opacity = String(1 - fadeOut);
                intro.current.style.transform = `translateY(${-40 * fadeOut}px)`;
                intro.current.style.visibility = fadeOut >= 1 ? "hidden" : "visible";
            }
            if (panel.current) {
                panel.current.style.opacity = String(fadeIn);
                panel.current.style.visibility = fadeIn <= 0 ? "hidden" : "visible";
            }
            if (hint.current) hint.current.style.opacity = String(1 - clamp(p / 0.05));
            const a = activeAt(p);
            if (a !== last.current) {
                setDir(a > last.current ? 1 : -1);
                last.current = a;
            }
            setActive(a);
        };
        const st = ScrollTrigger.create({
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (s) => apply(s.progress),
            onRefresh: (s) => apply(s.progress),
        });
        // stop rendering the canvas once the hero is scrolled past
        const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
        if (stage.current) io.observe(stage.current);
        return () => {
            st.kill();
            io.disconnect();
        };
    }, [still]);

    const part = parts[Math.max(0, active)];

    return (
        <div ref={track} className="relative h-[420vh] motion-reduce:h-auto">
            <div ref={stage} className="blueprint-grid sticky top-0 flex h-[100svh] flex-col overflow-hidden motion-reduce:static motion-reduce:h-auto">
                <div className="mx-auto grid min-h-0 w-full max-w-[1600px] flex-1 grid-rows-[minmax(0,1fr)_auto] gap-2 px-5 pt-16 motion-reduce:pt-28 lg:grid-cols-12 lg:grid-rows-1 lg:px-10 motion-reduce:pb-10">
                    {/* the canvas sits above the copy on phones and to the right on desktop */}
                    <div className="relative min-h-0 motion-reduce:h-[55vh] lg:order-last lg:col-span-7 lg:motion-reduce:h-[70vh]">
                        <PcScene progress={progress} active={active} still={still} frameloop={still ? "demand" : onScreen ? "always" : "never"} />
                    </div>

                    <div className="grid items-center pb-6 lg:col-span-5 lg:pb-0 [&>*]:col-start-1 [&>*]:row-start-1">
                        <div ref={intro}>
                            <p className="font-mono text-xs uppercase tracking-[0.12em] text-rakitin-orange">PC builds · upgrades · service</p>
                            <h1 className="mt-4 font-ttSquares text-[clamp(2.5rem,9vw,6.5rem)] leading-[0.92] tracking-[-0.02em]">
                                {["PCs built", "by hand in", "Gading Serpong."].map((line, i) => (
                                    <span key={line} className="block overflow-hidden pb-[0.06em]">
                                        <span className="block animate-rise motion-reduce:animate-none" style={{ animationDelay: `${i * 110}ms` }}>
                                            {line}
                                        </span>
                                    </span>
                                ))}
                            </h1>
                            <p className="mt-5 max-w-md text-base leading-relaxed text-white/70 lg:mt-7 lg:text-lg">
                                Gaming rigs and workstations, assembled, cable-managed and stress-tested at our workshop. Take one home today, or spec your own.
                            </p>
                            <div className="mt-6 flex flex-wrap gap-3 lg:mt-9">
                                <a href="#pcBuilder" className={`${btn} bg-rakitin-orange text-rakitin-bg hover:bg-white focus-visible:outline-white`}>
                                    Build yours
                                </a>
                                <a href="#prebuild" className={`${btn} border border-white/30 hover:border-white focus-visible:outline-rakitin-orange`}>
                                    Ready to ship
                                </a>
                            </div>
                            <button type="button" onClick={openAdvisor} className="mt-5 inline-block rounded text-left text-sm text-white/60 underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-rakitin-orange">
                                Not sure what to buy? Tell our advisor your budget →
                            </button>
                        </div>

                        {/* one part at a time while scrolling; screen readers and reduced motion get the full list below */}
                        <div ref={panel} aria-hidden="true" className="invisible opacity-0 motion-reduce:hidden" style={{ "--dir": dir } as CSSProperties}>
                            {/* keyed on the part, so each change remounts the text and replays its entrance */}
                            <p className="font-mono text-sm tabular-nums text-white/50">
                                <span className="inline-flex overflow-hidden align-bottom text-rakitin-orange">
                                    <span key={active} className="animate-swap">{pad(Math.max(0, active) + 1)}</span>
                                </span>{" "}
                                / {pad(parts.length)}
                            </p>
                            <p className="mt-3 overflow-hidden pb-[0.08em] font-ttSquares text-[clamp(2.25rem,6vw,5rem)] leading-[0.95]">
                                <span key={active} className="block animate-swap">{part.label}</span>
                            </p>
                            <p key={active} className="mt-3 max-w-sm animate-swap-fade text-lg text-white/70">{part.note}</p>
                            <div className="mt-6 flex gap-1.5">
                                {parts.map((p, i) => (
                                    <span key={p.label} className={`h-[3px] w-8 rounded-full transition-colors duration-300 ${i === active ? "bg-rakitin-orange" : i < active ? "bg-white/60" : "bg-white/15"}`} />
                                ))}
                            </div>
                            <a href="#pcBuilder" tabIndex={-1} className={`${btn} mt-8 inline-block bg-rakitin-orange text-rakitin-bg hover:bg-white`}>
                                Now pick yours →
                            </a>
                        </div>
                    </div>
                </div>

                <ol className="sr-only mx-auto w-full max-w-[1600px] gap-x-8 gap-y-6 px-5 pb-16 motion-reduce:not-sr-only motion-reduce:grid sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
                    {parts.map((p, i) => (
                        <li key={p.label} className="border-t border-white/15 pt-4">
                            <span className="font-mono text-sm text-rakitin-orange">{pad(i + 1)}</span>
                            <span className="mt-1 block font-semibold">{p.label}</span>
                            <span className="mt-1 block text-white/65">{p.note}</span>
                        </li>
                    ))}
                </ol>

                <div className="border-t border-white/10">
                    <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-5 py-3 text-sm lg:px-10">
                        <dl className="hidden gap-10 lg:flex">
                        {facts.map((f) => (
                            <div key={f.label} className="flex gap-3">
                                <dt className="font-mono text-xs uppercase tracking-[0.1em] text-white/40">{f.label}</dt>
                                <dd>{f.value}</dd>
                            </div>
                        ))}
                        </dl>
                        <p ref={hint} aria-hidden="true" className="font-mono text-xs uppercase tracking-[0.1em] text-white/45 motion-reduce:hidden">
                            Scroll to take it apart ↓
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
