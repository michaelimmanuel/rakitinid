import { FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa';

const links = [
    { href: "https://wa.me/6281381024919", icon: FaWhatsapp, label: "0813-8102-4919" },
    { href: "https://wa.me/6287862585962", icon: FaWhatsapp, label: "0878-6258-5962" },
    { href: "https://instagram.com/rakitinlah.id", icon: FaInstagram, label: "rakitinlah.id" },
    { href: "https://www.tiktok.com/@rakitinlah.id", icon: FaTiktok, label: "@rakitinlah.id" },
];

const linkClass = "flex items-center gap-3 rounded text-white/80 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";

export default function Contact() {
    return (
        <footer className="overflow-hidden border-t border-white/10">
            <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-24 lg:grid-cols-12 lg:px-10 lg:py-32">
                <div className="lg:col-span-5">
                    <h2 className="font-ttSquares text-5xl leading-[0.9] lg:text-8xl">Visit<br />the store</h2>
                    <address className="mt-6 not-italic leading-relaxed text-white/75">
                        Ruko Maggiore Grande Blok D-21, Gading,<br />
                        Kec. Serpong, Tangerang Selatan, Banten 15332
                    </address>
                    <p className="mt-4 text-white/75">
                        Thursday to Tuesday, 11:00–20:00<br />
                        <span className="text-white/50">Closed on Wednesdays</span>
                    </p>

                    <div className="mt-10 grid gap-8 sm:grid-cols-2">
                        <div>
                            <h3 className="text-sm font-medium text-white/50">Chat with us</h3>
                            <ul className="mt-3 space-y-3">
                                {links.map(({ href, icon: Icon, label }) => (
                                    <li key={href}>
                                        <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                                            <Icon className="h-5 w-5 text-rakitin-orange" aria-hidden="true" />
                                            {label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-white/50">Shop online</h3>
                            <a href="https://www.tokopedia.com/rakitinlahid" target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-3`}>
                                <img src="/images/tokopedia-logo.png" alt="" className="h-6 w-6" />
                                Tokopedia
                            </a>
                        </div>
                    </div>
                </div>

                <iframe
                    title="Rakitinlah.id store location on Google Maps"
                    className="h-80 w-full rounded-2xl border border-white/10 grayscale invert-[0.9] hue-rotate-180 lg:col-span-7 lg:h-full lg:min-h-[420px]"
                    src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d15863.72694017698!2d106.6370525!3d-6.2727072!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e698d3db8c84b71%3A0x13e5cf86a48d0c6!2sRAKITINLAHID%20%7C%20Rakit%20%26%20Upgrade%20PC%20Tangerang%20Gading%20Serpong!5e0!3m2!1sen!2sid!4v1733230023354!5m2!1sen!2sid"
                    loading="lazy"
                />
            </div>
            <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
                <div className="flex justify-between border-t border-white/10 py-6 text-sm text-white/40">
                    <span>© {new Date().getFullYear()} Rakitinlah.id</span>
                    <a href="#hero" className="hover:text-white">Back to top</a>
                </div>
            </div>
        </footer>
    );
}
