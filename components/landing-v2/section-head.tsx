// Eyebrow label, big display heading and an optional short intro, shared by the v2 sections.
export default function SectionHead({ eyebrow, title, intro, id }: { eyebrow: string; title: React.ReactNode; intro?: string; id?: string }) {
    return (
        <div data-reveal className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-rakitin-orange">{eyebrow}</p>
                <h2 id={id} className="mt-4 font-ttSquares text-[clamp(2.75rem,7vw,6rem)] leading-[0.9] tracking-[-0.02em]">{title}</h2>
            </div>
            {intro && <p className="max-w-sm text-lg leading-relaxed text-white/65">{intro}</p>}
        </div>
    );
}
