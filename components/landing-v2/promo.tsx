"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";

type Banner = { src: string; src_mobile: string; alt: string };

const round = "flex h-11 w-11 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white hover:text-rakitin-bg disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";

// Current deals from /admin/banner. Moves only when the visitor swipes or clicks; the next slide
// peeks in from the right so it's clear there's more.
export default function Promo() {
    const [banners, setBanners] = useState<Banner[] | null>(null);
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        fetch("/api/banner")
            .then((r) => (r.ok ? r.json() : []))
            .then(setBanners)
            .catch(() => setBanners([]));
    }, []);

    useEffect(() => {
        if (!api) return;
        const onSelect = () => setCurrent(api.selectedScrollSnap());
        api.on("select", onSelect).on("reInit", onSelect);
        return () => { api.off("select", onSelect).off("reInit", onSelect); };
    }, [api]);

    if (banners?.length === 0) return null;

    return (
        <section aria-labelledby="promo-title" className="border-t border-white/10 py-16 lg:py-24">
            <div className="mx-auto flex max-w-[1600px] items-end justify-between gap-6 px-5 lg:px-10">
                <h2 id="promo-title" className="font-mono text-xs uppercase tracking-[0.12em] text-rakitin-orange">This month at the store</h2>
                {!!banners && banners.length > 1 && (
                    <div className="flex items-center gap-4">
                        <span className="font-mono text-sm tabular-nums text-white/50" aria-live="polite">
                            {String(current + 1).padStart(2, "0")} / {String(banners.length).padStart(2, "0")}
                        </span>
                        <button type="button" onClick={() => api?.scrollPrev()} disabled={current === 0} className={round} aria-label="Previous promo">
                            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => api?.scrollNext()} disabled={current === banners.length - 1} className={round} aria-label="Next promo">
                            <ChevronRight className="h-5 w-5" aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>

            <Carousel setApi={setApi} opts={{ align: "start" }} className="mt-6 pl-5 lg:pl-10">
                <CarouselContent className="-ml-4">
                    {!banners && <CarouselItem className="basis-[88%] pl-4 lg:basis-[80%]"><div className="aspect-square animate-pulse rounded-2xl bg-rakitin-blue sm:aspect-video" /></CarouselItem>}
                    {banners?.map((b, i) => (
                        <CarouselItem key={i} className="basis-[88%] pl-4 last:pr-5 lg:basis-[80%] lg:last:pr-10">
                            <div className="relative aspect-square overflow-hidden rounded-2xl bg-rakitin-blue sm:aspect-video">
                                <Image src={b.src_mobile} alt={b.alt} fill sizes="88vw" className="object-cover sm:hidden" />
                                <Image src={b.src} alt={b.alt} fill sizes="80vw" className="hidden object-cover sm:block" />
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>
    );
}
