"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Lenis smooth scrolling driven by GSAP's ticker, plus one-time reveals for [data-reveal].
// Both are skipped for people who ask for reduced motion.
export default function SmoothScroll() {
    useEffect(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
            anchors: true,
            allowNestedScroll: true,
            // a Radix dialog is open (it locks the body): let it scroll natively
            prevent: () => document.body.hasAttribute("data-scroll-locked"),
        });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const ctx = gsap.context(() => {
            gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
                gsap.from(el, { y: 30, autoAlpha: 0, duration: 0.8, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }),
            );
        });

        return () => {
            ctx.revert();
            gsap.ticker.remove(tick);
            lenis.destroy();
        };
    }, []);
    return null;
}
