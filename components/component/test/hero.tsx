"use client";

import Image from 'next/image';
import Autoplay from "embla-carousel-autoplay"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useRef, type ReactNode } from 'react';
import axios from 'axios';

type Banner = { src: string; src_mobile: string; alt: string };

const ORANGE = "#f47133";

// Isometric projection: x runs to the lower right, y to the lower left, z is up.
const iso = (x: number, y: number, z: number) => [(x - y) * 0.866, (x + y) * 0.5 - z];
const poly = (...ps: number[][]) => ps.map((p) => p.join(",")).join(" ");

type Box = { x: number; y: number; z: number; w: number; d: number; h: number; tone?: "accent" | "glass" };

const tones = {
    base: ["#1f1f1f", "#141414", "#0b0b0b"],
    accent: [ORANGE, "#b8501f", "#8a3b16"],
    glass: ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.09)", "rgba(255,255,255,0.07)"],
};

function Solid({ b, stroke }: { b: Box; stroke: string }) {
    const { x, y, z, w, d, h } = b;
    const [top, right, left] = tones[b.tone ?? "base"];
    const x1 = x + w, y1 = y + d, z1 = z + h;
    const line = { stroke, strokeWidth: 1, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;
    return (
        <g>
            <polygon points={poly(iso(x1, y, z1), iso(x1, y1, z1), iso(x1, y1, z), iso(x1, y, z))} fill={right} {...line} />
            <polygon points={poly(iso(x, y1, z1), iso(x1, y1, z1), iso(x1, y1, z), iso(x, y1, z))} fill={left} {...line} />
            <polygon points={poly(iso(x, y, z1), iso(x1, y, z1), iso(x1, y1, z1), iso(x, y1, z1))} fill={top} {...line} />
        </g>
    );
}

// Draws children in the part's own (x, y) plane, lying flat at height z.
const Flat = ({ z, children }: { z: number; children: ReactNode }) => (
    <g transform={`matrix(0.866 0.5 -0.866 0.5 0 ${-z})`}>{children}</g>
);

const thin = { fill: "none", strokeWidth: 1, vectorEffect: "non-scaling-stroke" } as const;

function Fan({ cx, cy, r }: { cx: number; cy: number; r: number }) {
    return (
        <g {...thin} stroke="rgba(255,255,255,0.45)">
            <circle cx={cx} cy={cy} r={r} />
            {[0, 72, 144, 216, 288].map((a) => {
                const t = (a * Math.PI) / 180;
                return <path key={a} d={`M${cx + Math.cos(t) * r * 0.3},${cy + Math.sin(t) * r * 0.3} Q${cx + Math.cos(t + 0.7) * r * 0.75},${cy + Math.sin(t + 0.7) * r * 0.75} ${cx + Math.cos(t + 1.1) * r * 0.92},${cy + Math.sin(t + 1.1) * r * 0.92}`} />;
            })}
            <circle cx={cx} cy={cy} r={r * 0.28} fill={ORANGE} stroke="none" />
        </g>
    );
}

type Part = { label: string; note: string; rise: number; boxes: Box[]; detail?: ReactNode };

// Each part lifts straight up out of the case as you scroll. Parts further back rise higher,
// so nothing in front hides them.
const parts: Part[] = [
    {
        label: "Case", note: "Holds everything together and sets how air moves through the build.", rise: 0,
        boxes: [{ x: 0, y: 0, z: -8, w: 420, d: 400, h: 8 }, { x: 0, y: 0, z: 0, w: 420, d: 8, h: 70 }, { x: 0, y: 8, z: 0, w: 8, d: 392, h: 70 }],
    },
    {
        label: "Power supply", note: "Delivers steady power to every part.", rise: 70,
        boxes: [{ x: 300, y: 230, z: 0, w: 100, d: 150, h: 50 }],
        detail: <Flat z={50}><Fan cx={350} cy={305} r={38} /></Flat>,
    },
    {
        label: "Motherboard", note: "Connects every part. Its socket has to match the processor.", rise: 105,
        boxes: [{ x: 30, y: 30, z: 0, w: 260, d: 240, h: 5 }],
        detail: (
            <Flat z={5}>
                <g {...thin} stroke="rgba(255,255,255,0.3)">
                    <rect x={115} y={75} width={60} height={60} />
                    <rect x={45} y={45} width={50} height={20} />
                    {[200, 228].map((v) => <rect key={v} x={50} y={v} width={220} height={6} />)}
                </g>
            </Flat>
        ),
    },
    { label: "Storage", note: "Keeps Windows, your games and your files.", rise: 135, boxes: [{ x: 60, y: 252, z: 5, w: 130, d: 14, h: 3, tone: "accent" }] },
    {
        label: "Graphics card", note: "Draws every frame of your games.", rise: 165,
        boxes: [{ x: 50, y: 180, z: 40, w: 230, d: 65, h: 26 }],
        detail: <Flat z={66}><Fan cx={110} cy={212} r={27} /><Fan cx={195} cy={212} r={27} /></Flat>,
    },
    { label: "Processor", note: "Runs everything you open.", rise: 195, boxes: [{ x: 125, y: 85, z: 5, w: 40, d: 40, h: 5, tone: "accent" }] },
    {
        label: "RAM", note: "Holds whatever you're working on right now.", rise: 230,
        boxes: [0, 1, 2, 3].map((i) => ({ x: 215 + i * 14, y: 50, z: 5, w: 7, d: 125, h: 34, tone: "accent" as const })),
    },
    {
        label: "CPU cooler", note: "Keeps the processor cool under load.", rise: 275,
        boxes: [{ x: 100, y: 60, z: 10, w: 90, d: 90, h: 40 }],
        detail: <Flat z={50}><Fan cx={145} cy={105} r={36} /></Flat>,
    },
];

// The case's front walls are drawn after everything else so they sit in front of the parts inside.
const caseFront: Box[] = [{ x: 412, y: 8, z: 0, w: 8, d: 392, h: 70 }, { x: 0, y: 392, z: 0, w: 412, d: 8, h: 70 }];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);

// Scroll progress p: 0–0.35 lifts the parts apart, the rest steps through them one at a time.
const EXPLODE_END = 0.35;
const activePart = (p: number) => (p <= EXPLODE_END ? -1 : Math.min(parts.length - 1, Math.floor(((p - EXPLODE_END) / (1 - EXPLODE_END)) * parts.length)));

// The part being described lifts a little and turns orange; the rest stay put with dimmer edges.
const raise = (on: boolean) => ({ transform: on ? "translateY(-16px)" : "none", transition: "transform .35s" });

function ExplodedPc({ p, active }: { p: number; active: number }) {
    const e = ease(clamp(p / EXPLODE_END));
    const edge = (on: boolean) => (on ? ORANGE : active < 0 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.22)");

    return (
        <svg viewBox="-375 -185 750 715" className="absolute inset-0 h-full w-full" role="img" aria-label="A PC whose parts lift out of the case one at a time as you scroll">
            {/* moves down as the parts rise, so the whole drawing stays centred */}
            <g transform={`translate(0 ${e * 90})`}>
                {parts.map((part, i) => (
                    <g key={part.label} transform={`translate(0 ${-part.rise * e})`}>
                        <g style={raise(i === active)}>
                            {part.boxes.map((b, j) => <Solid key={j} b={b} stroke={edge(i === active)} />)}
                            {part.detail}
                        </g>
                    </g>
                ))}
                <g style={raise(active === 0)}>
                    {caseFront.map((b, j) => <Solid key={j} b={b} stroke={edge(active === 0)} />)}
                    <g transform="matrix(-0.866 0.5 0 -1 363.7 210)">
                        {[110, 200, 290].map((v) => <Fan key={v} cx={v} cy={35} r={24} />)}
                    </g>
                </g>
            </g>
        </svg>
    );
}

const facts = [
    { label: "Open", value: "Thursday to Tuesday, 11:00–20:00" },
    { label: "Store", value: "Gading Serpong, Tangerang" },
    { label: "Every build", value: "Windows 11 Pro pre-installed" },
];

const SLIDE_MS = 6000;
const roundBtn = "flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-rakitin-bg/40 backdrop-blur transition-colors hover:bg-white hover:text-rakitin-bg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";

// Full-bleed promo banners from /admin/banner. Desktop art is 16:9, mobile art is square,
// so the hero never gets taller than 16:9 and the art isn't cropped.
function BannerHero() {
    const [images, setImages] = useState<Banner[]>([]);
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);
    const [autoplay] = useState(() => Autoplay({ delay: SLIDE_MS, stopOnInteraction: false }));

    useEffect(() => {
        axios
            .get("/api/banner")
            .then((response) => setImages(response.data))
            .catch((error) => console.log("Error fetching banners:", error));
    }, []);

    useEffect(() => {
        if (!api) return;
        const onSelect = () => setCurrent(api.selectedScrollSnap());
        api.on("select", onSelect).on("reInit", onSelect);
        return () => { api.off("select", onSelect).off("reInit", onSelect); };
    }, [api]);

    const go = (fn: () => void) => { fn(); autoplay.reset(); };

    return (
        <Carousel setApi={setApi} plugins={[autoplay]} opts={{ loop: true }} className="relative">
            <div className="relative bg-rakitin-blue/40">
            <CarouselContent className="ml-0">
                {images.length === 0 && (
                    <CarouselItem className="aspect-square animate-pulse pl-0 sm:aspect-auto sm:h-[min(calc(100svh-4rem),56.25vw)]" />
                )}
                {images.map((image, index) => (
                    <CarouselItem key={index} className="relative aspect-square pl-0 sm:aspect-auto sm:h-[min(calc(100svh-4rem),56.25vw)]">
                        <Image src={image.src_mobile} alt={image.alt} fill sizes="100vw" className="object-cover sm:hidden" priority={index === 0} />
                        <Image src={image.src} alt={image.alt} fill sizes="100vw" className="hidden object-cover sm:block" priority={index === 0} />
                    </CarouselItem>
                ))}
            </CarouselContent>
            {images.length > 1 && (
                <div className="flex items-center gap-4 px-5 pt-5 sm:absolute sm:bottom-0 sm:right-0 sm:p-5 lg:p-8 lg:pr-10">
                    <div className="flex flex-1 gap-1.5 sm:w-48 sm:flex-none lg:w-64">
                        {images.map((image, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => go(() => api?.scrollTo(i))}
                                aria-label={`Show promo ${i + 1} of ${images.length}`}
                                aria-current={i === current}
                                className="group flex h-6 flex-1 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-rakitin-orange"
                            >
                                <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/25 group-hover:bg-white/45">
                                    <span
                                        key={i === current ? `on-${current}` : "off"}
                                        style={{ "--slide-ms": `${SLIDE_MS}ms` } as React.CSSProperties}
                                        className={`absolute inset-0 origin-left bg-white ${i < current ? "scale-x-100" : i === current ? "animate-fill motion-reduce:animate-none" : "scale-x-0"}`}
                                    />
                                </span>
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => go(() => api?.scrollPrev())} className={roundBtn} aria-label="Previous promo">
                            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => go(() => api?.scrollNext())} className={roundBtn} aria-label="Next promo">
                            <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            )}
            </div>

            {/* desktop banners leave the left half clear for this text; below lg it sits under the banner */}
            <div className="lg:pointer-events-none lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[60%] lg:items-center lg:bg-gradient-to-r lg:from-rakitin-bg/85 lg:via-rakitin-bg/45 lg:to-transparent">
                <div className="px-5 pb-10 pt-8 lg:pointer-events-auto lg:max-w-[64rem] lg:py-0 lg:pl-10 xl:pl-16">
                    <h1 className="font-ttSquares text-[10vw] leading-[0.92] tracking-tight sm:text-6xl lg:text-[3.9vw] 2xl:text-[4.75rem]">
                        {["BUILD YOUR DREAM", "PC TODAY."].map((line, i) => (
                            <span key={line} className="block overflow-hidden pb-[0.06em]">
                                <span className="block animate-rise motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }}>
                                    {line}
                                </span>
                            </span>
                        ))}
                    </h1>
                    <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 lg:mt-8 lg:text-lg xl:text-xl">
                        From gaming rigs to high-performance workstations, Rakitinlah.id offers custom PC solutions tailored to your
                        needs. Experience power, precision, and personalized design.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3 lg:mt-10">
                        <a href="#prebuild" className="rounded-full bg-rakitin-orange px-6 py-3 font-semibold text-rakitin-bg transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            Explore Ready-to-Ship PCs
                        </a>
                        <a href="#pcBuilder" className="rounded-full border border-white/40 bg-rakitin-bg/40 px-6 py-3 font-semibold backdrop-blur transition-colors hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange">
                            Create Your Custom PC
                        </a>
                    </div>
                </div>
            </div>

        </Carousel>
    );
}

function ExplodedSection() {
    const [p, setP] = useState(0);
    const track = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let frame = 0;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            // no scroll animation: show the parts already lifted apart
            frame = requestAnimationFrame(() => setP(EXPLODE_END));
            return () => cancelAnimationFrame(frame);
        }
        const update = () => {
            frame = 0;
            const el = track.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            setP(clamp(-r.top / (r.height - window.innerHeight)));
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        frame = requestAnimationFrame(update);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            cancelAnimationFrame(frame);
        };
    }, []);

    const active = activePart(p);
    const part = parts[Math.max(0, active)];

    return (
        <div ref={track} className="relative h-[240vh] motion-reduce:h-auto lg:h-[320vh]">
            <div className="blueprint-grid sticky top-0 flex h-[100svh] flex-col overflow-hidden border-t border-white/10 motion-reduce:static motion-reduce:min-h-[100svh]">
                <div className="mx-auto grid min-h-0 w-full max-w-[1600px] flex-1 grid-rows-[auto_1fr] gap-4 px-5 pt-20 lg:grid-cols-12 lg:grid-rows-1 lg:px-10 lg:pt-16">
                    <div className="flex flex-col justify-center lg:col-span-5">
                        <h2 className="font-ttSquares text-[10vw] leading-[0.9] tracking-tight lg:text-[4.6vw] 2xl:text-[5.5rem]">
                            Every part, fitted by hand.
                        </h2>
                        <p className="mt-6 hidden max-w-sm text-lg leading-relaxed text-white/70 lg:block">
                            Each build is assembled, cable-managed and tested at our Serpong workshop.
                        </p>

                        <div className="mt-6 min-h-[7.5rem] border-l-2 border-rakitin-orange pl-5 transition-opacity duration-300 lg:mt-12" style={{ opacity: active < 0 ? 0 : 1 }} aria-hidden={active < 0}>
                            <p className="text-sm text-white/50">Part {Math.max(0, active) + 1} of {parts.length}</p>
                            <p className="mt-1 font-ttSquares text-3xl lg:text-4xl">{part.label}</p>
                            <p className="mt-2 max-w-sm text-white/70">{part.note}</p>
                        </div>

                        <a href="#pcBuilder" className="mt-8 hidden self-start rounded-full bg-rakitin-orange px-5 py-2.5 font-semibold text-rakitin-bg transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:inline-block">
                            Choose your parts
                        </a>
                    </div>
                    <div className="relative min-h-0 lg:col-span-7">
                        <ExplodedPc p={p} active={active} />
                    </div>
                </div>

                <div className="border-t border-white/10">
                    <dl className="mx-auto hidden max-w-[1600px] grid-cols-4 gap-6 px-10 py-4 text-sm lg:grid">
                        {facts.map((f) => (
                            <div key={f.label} className="flex gap-3">
                                <dt className="text-white/45">{f.label}</dt>
                                <dd>{f.value}</dd>
                            </div>
                        ))}
                        <dd className="text-right text-white/45 transition-opacity motion-reduce:hidden" style={{ opacity: 1 - clamp(p * 3) }} aria-hidden="true">
                            Keep scrolling to take it apart
                        </dd>
                    </dl>
                </div>
            </div>
        </div>
    );
}

export default function HeroPage() {
    return (
        <>
            <BannerHero />
            <ExplodedSection />
        </>
    );
}
