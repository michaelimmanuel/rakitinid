import Image from 'next/image'
import Link from 'next/link'

const categories = [
  {
    href: '/GamingPc',
    img: '/images/gaming.jpeg',
    title: 'Gaming',
    text: 'Smooth frame rates in the most demanding games, with headroom for editing and streaming.',
    cta: 'Shop gaming PCs',
  },
  {
    href: '/WorkstationPc',
    img: '/images/office.jpeg',
    title: 'Workstation',
    text: 'For 4K rendering, 3D work, AI models and office machines that run all day.',
    cta: 'Shop workstations',
  },
]

const PrebuiltCategory = () => {
  return (
    <div className="border-t border-white/10 bg-rakitin-bg text-white">
      <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-4 px-5 pb-12 pt-24 lg:flex-row lg:items-end lg:px-10 lg:pt-32">
        <h2 className="font-ttSquares text-5xl leading-[0.9] lg:text-8xl">Ready<br />to ship</h2>
        <p className="max-w-sm text-lg text-white/70">
          Pre-built PCs we&apos;ve already assembled, cable-managed and stress-tested. Take one home today.
        </p>
      </div>

      <div className="grid gap-px bg-white/10 md:grid-cols-2">
        {categories.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group relative flex h-[75vh] min-h-[480px] flex-col justify-end overflow-hidden bg-rakitin-bg text-white focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-rakitin-orange"
          >
            <Image
              src={c.img}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105 motion-reduce:transition-none"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-rakitin-bg via-rakitin-bg/30 to-transparent" />
            <div className="relative p-6 lg:p-10">
              <h3 className="font-ttSquares text-[14vw] leading-[0.85] md:text-[5.6vw] 2xl:text-[6rem]">{c.title}</h3>
              <div className="mt-6 flex flex-col justify-between gap-5 border-t border-white/25 pt-5 lg:flex-row lg:items-center">
                <p className="max-w-sm text-white/75">{c.text}</p>
                <span className="shrink-0 self-start rounded-full bg-white px-5 py-2.5 font-semibold text-rakitin-bg transition-colors group-hover:bg-rakitin-orange lg:self-auto">
                  {c.cta}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default PrebuiltCategory
