const services = [
    { href: "#prebuild", title: "Build", text: "Ready-to-ship gaming and workstation PCs, tested before pickup." },
    { href: "#pcBuilder", title: "Upgrade", text: "A new GPU, CPU or RAM for the PC you already own." },
    { href: "#contact", title: "Service", text: "Bring in a PC that's acting up and we'll find the fault." },
    { href: "#maintenance", title: "Maintenance", text: "Deep cleaning and fresh thermal paste, from Rp 125K." },
];

export default function Service() {
    return (
        <div className="mx-auto max-w-[1600px] px-5 pb-24 lg:px-10 lg:pb-32">
            <h2 className="sr-only">What we do</h2>
            <ul className="border-t border-white/15">
                {services.map(({ href, title, text }) => (
                    <li key={title} className="border-b border-white/15">
                        <a
                            href={href}
                            className="group relative grid items-center gap-2 overflow-hidden py-6 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rakitin-orange md:grid-cols-12 lg:py-8"
                        >
                            {/* orange fill wipes up from the baseline on hover */}
                            <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-rakitin-orange transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-y-100 motion-reduce:transition-none" />
                            <span className="relative font-ttSquares text-5xl leading-none transition-[color,transform] duration-500 group-hover:translate-x-4 group-hover:text-rakitin-bg md:col-span-7 lg:text-8xl">
                                {title}
                            </span>
                            <span className="relative max-w-sm text-white/65 transition-colors duration-500 group-hover:text-rakitin-bg md:col-span-5 md:justify-self-end md:pr-4 lg:text-lg">
                                {text}
                            </span>
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}
