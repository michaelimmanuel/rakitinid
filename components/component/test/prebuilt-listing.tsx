"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { barlow, barlowCond } from "@/app/fonts";
import NavBar from "@/components/Navbar";
import Contact from "@/components/component/test/contact";
import PrebuildCard from "@/components/component/test/prebuilt-card";
import PrebuiltDetails, { type PrebuiltItem } from "@/components/component/test/prebuilt-detail";
import { primaryBtn, secondaryBtn } from "@/components/component/test/item-dialog";

const RANGES = [
    { label: "All prices", test: () => true },
    { label: "Under Rp 10.000.000", test: (p: number) => p < 10_000_000 },
    { label: "Rp 10.000.000 – 20.000.000", test: (p: number) => p >= 10_000_000 && p <= 20_000_000 },
    { label: "Over Rp 20.000.000", test: (p: number) => p > 20_000_000 },
];

const chip = "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";

export default function PrebuiltListing({ title, intro, endpoint }: { title: string; intro: string; endpoint: string }) {
    const [prebuilts, setPrebuilts] = useState<PrebuiltItem[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [range, setRange] = useState(0);
    const [selected, setSelected] = useState<PrebuiltItem | null>(null);

    useEffect(() => {
        let ignore = false;
        axios.get<PrebuiltItem[]>(endpoint)
            .then((res) => { if (!ignore) setPrebuilts(res.data); })
            .catch(() => { if (!ignore) setFailed(true); });
        return () => { ignore = true; };
    }, [endpoint, attempt]);

    const shown = prebuilts?.filter((p) => RANGES[range].test(p.price)) ?? [];

    return (
        <main className={`${barlow.className} ${barlowCond.variable} grain min-h-screen bg-rakitin-bg text-white`}>
            <NavBar />

            <header className="mx-auto flex max-w-[1600px] flex-col justify-between gap-6 px-5 pb-10 pt-16 lg:flex-row lg:items-end lg:px-10 lg:pt-24">
                <h1 className="font-ttSquares text-[12vw] leading-[0.85] lg:text-[7.5vw] 2xl:text-[9rem]">{title}</h1>
                <p className="max-w-sm text-lg text-white/70">{intro}</p>
            </header>

            <div className="sticky top-16 z-30 border-y border-white/10 bg-rakitin-bg/85 backdrop-blur-md">
                <div role="group" aria-label="Filter by price" className="mx-auto flex max-w-[1600px] gap-2 overflow-x-auto px-5 py-3 lg:px-10">
                    {RANGES.map((r, i) => (
                        <button
                            key={r.label}
                            type="button"
                            aria-pressed={range === i}
                            onClick={() => setRange(i)}
                            className={`${chip} ${range === i ? "border-rakitin-orange bg-rakitin-orange text-rakitin-bg" : "border-white/20 text-white/75 hover:border-white hover:text-white"}`}
                        >
                            {r.label}
                        </button>
                    ))}
                </div>
            </div>

            <section className="mx-auto max-w-[1600px] px-5 py-10 lg:px-10" aria-live="polite">
                {failed ? (
                    <div className="py-20 text-center">
                        <p className="text-lg">These PCs didn&apos;t load. Check your connection and try again.</p>
                        <button type="button" className={`${secondaryBtn} mt-6`} onClick={() => { setFailed(false); setAttempt((a) => a + 1); }}>
                            Try again
                        </button>
                    </div>
                ) : !prebuilts ? (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2].map((i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-rakitin-blue" />)}
                    </div>
                ) : shown.length === 0 ? (
                    <p className="py-20 text-center text-lg text-white/70">
                        Nothing in this price range right now. Try another range, or build your own below.
                    </p>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {shown.map((p) => (
                            <PrebuildCard
                                key={p.id}
                                src={p.coverImage}
                                alt={p.name}
                                title={p.name}
                                subtitle={p.subtitle}
                                price={p.price}
                                items={p.items}
                                discountPrice={p.discountPrice}
                                onSelect={() => setSelected(p)}
                            />
                        ))}
                    </div>
                )}
            </section>

            <section className="border-t border-white/10">
                <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-6 px-5 py-16 lg:flex-row lg:items-center lg:px-10">
                    <h2 className="font-ttSquares text-4xl leading-tight lg:text-6xl">Want something different?</h2>
                    <Link href="/#pcBuilder" className={`${primaryBtn} self-start text-lg lg:self-auto`}>Build your own PC</Link>
                </div>
            </section>

            <Contact />

            <PrebuiltDetails isOpen={!!selected} onClose={() => setSelected(null)} item={selected} />
        </main>
    );
}
