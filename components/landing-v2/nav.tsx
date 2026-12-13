"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

const links = [
    { href: "#pcBuilder", label: "Build" },
    { href: "#prebuild", label: "Ready to ship" },
    { href: "#services", label: "Service" },
    { href: "#contact", label: "Visit" },
];
const WA = "https://wa.me/6281381024919";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";

// Slides away while scrolling down, comes back as soon as you scroll up.
export default function Nav() {
    const [hidden, setHidden] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        let last = scrollY;
        const onScroll = () => {
            const y = scrollY;
            setHidden(y > 80 && y > last);
            last = y;
        };
        addEventListener("scroll", onScroll, { passive: true });
        return () => removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-rakitin-bg/80 backdrop-blur-md transition-transform duration-500 ease-expo ${hidden && !open ? "-translate-y-full" : ""}`}
            onFocusCapture={() => setHidden(false)}
        >
            <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-6 px-5 lg:px-10">
                <a href="#hero" className={`shrink-0 rounded ${focus}`}>
                    <Image src="/rakitin-logo.png" alt="Rakitinlah.id home" width={150} height={40} priority />
                </a>

                <ul className="hidden items-center gap-1 md:flex">
                    {links.map((l) => (
                        <li key={l.href}>
                            <a href={l.href} className={`rounded-md px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:text-white ${focus}`}>
                                {l.label}
                            </a>
                        </li>
                    ))}
                    <li>
                        <a href={WA} target="_blank" rel="noopener noreferrer" className={`ml-3 flex items-center gap-2 rounded-full bg-rakitin-orange px-4 py-2 text-sm font-semibold text-rakitin-bg transition-colors hover:bg-white ${focus}`}>
                            <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
                            Chat on WhatsApp
                        </a>
                    </li>
                </ul>

                <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="nav-menu" className={`rounded-md p-2 text-white/80 hover:text-white md:hidden ${focus}`}>
                    <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
                    {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
                </button>
            </nav>

            {open && (
                <ul id="nav-menu" className="space-y-1 border-t border-white/10 px-5 pb-5 pt-2 md:hidden">
                    {links.map((l) => (
                        <li key={l.href}>
                            <a href={l.href} onClick={() => setOpen(false)} className={`block rounded-md px-3 py-3 text-lg font-medium text-white/85 hover:bg-white/5 ${focus}`}>
                                {l.label}
                            </a>
                        </li>
                    ))}
                    <li className="pt-2">
                        <a href={WA} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2 rounded-full bg-rakitin-orange px-4 py-3 font-semibold text-rakitin-bg ${focus}`}>
                            <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                            Chat on WhatsApp
                        </a>
                    </li>
                </ul>
            )}
        </header>
    );
}
