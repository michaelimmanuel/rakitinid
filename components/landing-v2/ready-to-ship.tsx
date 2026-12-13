"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import PrebuildCard from "@/components/component/test/prebuilt-card";
import PrebuiltDetails, { type PrebuiltItem } from "@/components/component/test/prebuilt-detail";
import SectionHead from "./section-head";

const kinds = [
    { key: "gaming", label: "Gaming", endpoint: "/api/prebuilt/gaming", href: "/GamingPc" },
    { key: "workstation", label: "Workstation", endpoint: "/api/prebuilt/workstation", href: "/WorkstationPc" },
] as const;
type Kind = (typeof kinds)[number]["key"];

const SHOWN = 8; // the rest live on the category page
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";
const round = `flex h-11 w-11 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white hover:text-rakitin-bg ${focus}`;
const card = "w-[80vw] shrink-0 snap-start sm:w-[22rem] lg:w-[24rem]";

export default function ReadyToShip() {
    const [kind, setKind] = useState<Kind>("gaming");
    const [data, setData] = useState<Partial<Record<Kind, PrebuiltItem[] | "error">>>({});
    const [selected, setSelected] = useState<PrebuiltItem | null>(null);
    const rail = useRef<HTMLUListElement>(null);
    const k = kinds.find((x) => x.key === kind)!;
    const list = data[kind];

    useEffect(() => {
        if (data[kind]) return;
        let ignore = false;
        fetch(k.endpoint)
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((rows: PrebuiltItem[]) => { if (!ignore) setData((d) => ({ ...d, [kind]: rows })); })
            .catch(() => { if (!ignore) setData((d) => ({ ...d, [kind]: "error" })); });
        return () => { ignore = true; };
    }, [kind, k.endpoint, data]);

    const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

    return (
        <div className="border-t border-white/10 py-24 lg:py-32">
            <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
                <SectionHead eyebrow="Ready to ship" title={<>Take one<br />home today.</>} intro="Already assembled, cable-managed and stress-tested. Tap a PC for the full spec list." />

                <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
                    <div role="group" aria-label="PC type" className="flex gap-2">
                        {kinds.map((x) => (
                            <button
                                key={x.key}
                                type="button"
                                aria-pressed={kind === x.key}
                                onClick={() => { setKind(x.key); rail.current?.scrollTo({ left: 0 }); }}
                                className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${focus} ${kind === x.key ? "border-rakitin-orange bg-rakitin-orange text-rakitin-bg" : "border-white/20 text-white/75 hover:border-white hover:text-white"}`}
                            >
                                {x.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        {Array.isArray(list) && list.length > 0 && (
                            <Link href={k.href} className={`group mr-2 flex items-center gap-2 rounded text-sm font-semibold text-white/80 hover:text-white ${focus}`}>
                                All {k.label.toLowerCase()} PCs
                                <ArrowRight className="h-4 w-4 text-rakitin-orange transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                            </Link>
                        )}
                        <button type="button" onClick={() => scroll(-1)} className={`${round} hidden md:flex`} aria-label="Scroll left"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
                        <button type="button" onClick={() => scroll(1)} className={`${round} hidden md:flex`} aria-label="Scroll right"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
                    </div>
                </div>
            </div>

            <div aria-live="polite" className="mt-8">
                {list === "error" ? (
                    <p className="mx-auto max-w-[1600px] px-5 text-lg text-white/70 lg:px-10">
                        These PCs didn&apos;t load. <Link href={k.href} className="text-rakitin-orange underline underline-offset-4">See all {k.label.toLowerCase()} PCs</Link> instead.
                    </p>
                ) : list?.length === 0 ? (
                    <p className="mx-auto max-w-[1600px] px-5 text-lg text-white/70 lg:px-10">
                        No {k.label.toLowerCase()} PCs ready right now. <a href="#pcBuilder" className="text-rakitin-orange underline underline-offset-4">Build your own</a> instead.
                    </p>
                ) : (
                    <ul ref={rail} className="flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 pb-4 scrollbar-hide lg:scroll-pl-10 lg:px-10">
                        {!list
                            ? [0, 1, 2, 3].map((i) => <li key={i} className={`${card} aspect-[3/4] animate-pulse rounded-2xl bg-rakitin-blue`} />)
                            : list.slice(0, SHOWN).map((p) => (
                                  <li key={p.id} className={card}>
                                      <PrebuildCard src={p.coverImage} alt={p.name} title={p.name} subtitle={p.subtitle} price={p.price} items={p.items} discountPrice={p.discountPrice} onSelect={() => setSelected(p)} />
                                  </li>
                              ))}
                    </ul>
                )}
            </div>

            <PrebuiltDetails isOpen={!!selected} onClose={() => setSelected(null)} item={selected} />
        </div>
    );
}
