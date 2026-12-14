import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import SectionHead from "./section-head";

const tile = "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-rakitin-blue/60 p-6 transition-colors duration-300 hover:border-rakitin-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange lg:p-8";
const arrow = "h-6 w-6 shrink-0 text-white/50 transition-[transform,color] duration-300 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-rakitin-orange";

function Head({ n, title }: { n: string; title: string }) {
    return (
        <div className="flex items-start justify-between gap-4">
            <div>
                <span className="font-mono text-xs text-white/40">{n}</span>
                <h3 className="mt-2 font-ttSquares text-4xl leading-none lg:text-5xl">{title}</h3>
            </div>
            <ArrowUpRight className={arrow} aria-hidden="true" />
        </div>
    );
}

// Four tiles of different weight: building is the main business, so it gets the big one.
export default function Services() {
    return (
        <div className="mx-auto max-w-[1600px] px-5 py-24 lg:px-10 lg:py-32">
            <SectionHead eyebrow="What we do" title={<>Build, upgrade,<br />fix, clean.</>} intro="One workshop for the whole life of your PC, from the first build to its yearly clean." />

            <div className="mt-14 grid gap-3 md:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(15rem,auto))]">
                <a href="#prebuild" className={`${tile} min-h-[26rem] md:col-span-2 lg:row-span-2`}>
                    <Image src="/images/gaming.jpeg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover opacity-50 transition-[transform,opacity] duration-700 ease-expo group-hover:scale-105 group-hover:opacity-60 motion-reduce:transition-none" />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-rakitin-bg via-rakitin-bg/50 to-transparent" />
                    <div className="relative"><Head n="01" title="Build" /></div>
                    <p className="relative max-w-sm text-lg text-white/80">Gaming and workstation PCs, assembled, cable-managed and stress-tested before you pick them up.</p>
                </a>
                <a href="#pcBuilder" className={`${tile} md:col-span-2`}>
                    <Head n="02" title="Upgrade" />
                    <p className="mt-10 max-w-sm text-white/70">A new GPU, CPU or RAM for the PC you already own. Pick the part in the builder and we&apos;ll check it fits.</p>
                </a>
                <a href="#contact" className={tile}>
                    <Head n="03" title="Service" />
                    <p className="mt-10 text-white/70">Bring in a PC that&apos;s acting up and we&apos;ll find the fault.</p>
                </a>
                <a href="#maintenance" className={tile}>
                    <Head n="04" title="Clean" />
                    <p className="mt-10 text-white/70">
                        Deep cleaning and fresh thermal paste, from <span className="font-mono text-white">Rp 150K</span>.
                    </p>
                </a>
            </div>
        </div>
    );
}
