import type { Metadata } from "next";
import { barlow, barlowCond, mono } from "@/app/fonts";
import SmoothScroll from "@/components/landing-v2/smooth-scroll";
import Nav from "@/components/landing-v2/nav";
import Hero from "@/components/landing-v2/hero";
import Promo from "@/components/landing-v2/promo";
import Services from "@/components/landing-v2/services";
import ReadyToShip from "@/components/landing-v2/ready-to-ship";
import Advisor from "@/components/landing-v2/advisor";
import PcBuilder from "@/components/component/test/pcBuilder";
import Maintenence from "@/components/component/test/maintenence";
import WhatSetsUsApart from "@/components/component/test/whatSetsUs";
import Contact from "@/components/component/test/contact";

// Preview of the new landing page; it replaces / once approved.
export const metadata: Metadata = {
    title: "Rakitinlah.id | PCs built by hand in Gading Serpong",
    description: "Gaming and workstation PCs, assembled and tested in Gading Serpong. Build your own, buy one ready to ship, or bring yours in for an upgrade or a clean.",
    robots: { index: false },
};

// Section ids match the old page, so links shared from it still land in the right place.
export default function Page() {
    return (
        <main className={`${barlow.className} ${barlowCond.variable} ${mono.variable} grain bg-rakitin-bg text-white`}>
            <SmoothScroll />
            <Nav />
            <section id="hero" aria-label="Introduction">
                <Hero />
            </section>
            <Promo />
            <section id="services" className="scroll-mt-16">
                <Services />
            </section>
            <section id="prebuild" className="scroll-mt-16">
                <ReadyToShip />
            </section>
            <section id="advisor" className="scroll-mt-16 border-t border-white/10">
                <Advisor />
            </section>
            <section id="pcBuilder" className="scroll-mt-16">
                <PcBuilder />
            </section>
            <section id="maintenance" className="scroll-mt-16 border-t border-white/10">
                <Maintenence />
            </section>
            <section id="whatSetsUsApart" className="scroll-mt-16">
                <WhatSetsUsApart />
            </section>
            <section id="contact" className="scroll-mt-16">
                <Contact />
            </section>
        </main>
    );
}
