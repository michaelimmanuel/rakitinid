"use client";

import Image from 'next/image'
import { useState } from 'react'

const tiers = [
  { dir: 'bronze', name: 'Bronze', price: '125K', fits: '' },
  { dir: 'silver', name: 'Silver', price: '175K', fits: 'ATX – mATX' },
  { dir: 'gold', name: 'Gold', price: '300K', fits: 'ATX – mATX' },
  { dir: 'ultimate', name: 'Ultimate', price: '400K', fits: 'ATX – mATX' },
]

// one row per kind of work; cells follow the tier order above
const rows: { label: string; cells: string[] }[] = [
  { label: 'CPU thermal paste', cells: ['Repaste', 'Repaste', 'Premium paste', 'Premium paste'] },
  { label: 'Components', cells: ['Dusting', 'Detailed dusting', 'Full cleaning', 'Detailing'] },
  { label: 'Case', cells: ['', '', 'Cleaning', 'Wash & detailing'] },
  { label: 'Full teardown & reassembly', cells: ['', '', 'Included', 'Included'] },
]

function Compare({ dir, n, name }: { dir: string; n: number; name: string }) {
  const [pos, setPos] = useState(50)
  return (
    <div className="relative aspect-square select-none overflow-hidden rounded-2xl bg-white/5">
      <Image src={`/${dir}/${n}-after.jpg`} alt={`${name} package, after cleaning`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={`/${dir}/${n}-before.jpg`} alt={`${name} package, before cleaning`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 bg-rakitin-orange" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-rakitin-orange font-cond text-lg text-rakitin-bg">
          ‹ ›
        </span>
      </div>
      <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-rakitin-bg/80 px-3 py-1 text-sm">Before</span>
      <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-rakitin-bg/80 px-3 py-1 text-sm">After</span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Drag to compare before and after cleaning"
        className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-inset ring-rakitin-orange opacity-0 peer-focus-visible:opacity-100" />
    </div>
  )
}

const Maintenence = () => {
  const [tier, setTier] = useState(3)
  const [photo, setPhoto] = useState(1)
  const t = tiers[tier]

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-24 lg:px-10 lg:py-32">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <h2 className="font-ttSquares text-5xl leading-[0.9] lg:text-8xl">Maintenance</h2>
        <p className="max-w-sm text-lg text-white/65">
          Dust and dried thermal paste cost you frames and add fan noise. Drop your PC off and pick it up running cool.
        </p>
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <div className="-mx-5 overflow-x-auto px-5 lg:col-span-7 lg:mx-0 lg:px-0">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <caption className="sr-only">Maintenance packages compared. Choose a package to see its before and after photos.</caption>
            <thead>
              <tr>
                <td className="w-[28%]" />
                {tiers.map((x, i) => (
                  <th key={x.dir} scope="col" className="p-0 align-bottom font-normal">
                    <button
                      type="button"
                      onClick={() => { setTier(i); setPhoto(1) }}
                      aria-pressed={tier === i}
                      className={`w-full rounded-t-xl px-3 pb-4 pt-5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rakitin-orange ${tier === i ? 'bg-rakitin-orange text-rakitin-bg' : 'hover:bg-white/5'}`}
                    >
                      <span className="block font-semibold">{x.name}</span>
                      <span className="mt-1 block font-ttSquares text-3xl leading-none">{x.price}</span>
                      <span className={`mt-1 block h-4 text-xs ${tier === i ? 'text-rakitin-bg/70' : 'text-white/45'}`}>{x.fits}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-white/15">
                  <th scope="row" className="py-4 pr-4 text-sm font-normal text-white/55">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`px-3 py-4 text-sm ${tier === i ? 'bg-rakitin-orange/15' : ''} ${c ? '' : 'text-white/25'}`}>
                      {c || <><span aria-hidden="true">–</span><span className="sr-only">Not included</span></>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5">
          <Compare key={`${t.dir}-${photo}`} dir={t.dir} n={photo} name={t.name} />
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-white/55">{t.name} package, drag to compare</p>
            <div className="flex gap-2">
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPhoto(n)}
                  aria-label={`Photo ${n} of 3`}
                  aria-pressed={photo === n}
                  className={`h-9 w-9 rounded-full border text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange ${photo === n ? 'border-white bg-white text-rakitin-bg' : 'border-white/25 hover:border-white'}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Maintenence
