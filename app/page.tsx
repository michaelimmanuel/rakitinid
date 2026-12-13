import { barlow, barlowCond } from "@/app/fonts";
import HeroPage from "@/components/component/test/hero";
import PcBuilder from "@/components/component/test/pcBuilder";
import Service from "@/components/component/test/service";
import WhatSetsUsApart from "@/components/component/test/whatSetsUs";
import Contact from "@/components/component/test/contact";
import Maintenence from "@/components/component/test/maintenence";
import PrebuiltCategory from "@/components/component/test/prebuilt-category";
import NavBar from "@/components/Navbar";

export default function Page() {
    return (
        <main className={`${barlow.className} ${barlowCond.variable} grain bg-rakitin-bg text-white`}>
            <NavBar />
            <section id="hero" className="scroll-mt-20">
                <HeroPage />
            </section>
            <section id="service" className="scroll-mt-20">
                <Service />
            </section>
            <section id="prebuild" className="scroll-mt-20">
                <PrebuiltCategory />
            </section>
            <section id="maintenance" className="scroll-mt-20">
                <Maintenence />
            </section>
            <section id="whatSetsUsApart" className="scroll-mt-20">
                <WhatSetsUsApart />
            </section>
            <section id="pcBuilder" className="scroll-mt-20">
                <PcBuilder />
            </section>
            <section id="contact" className="scroll-mt-20">
                <Contact />
            </section>
        </main>
    );
}
