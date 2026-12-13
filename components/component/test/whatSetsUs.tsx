const points = [
  { title: "Trusted by the community", text: "Thousands of customers have brought their builds, upgrades and repairs to us." },
  { title: "Built by hand", text: "Every PC is assembled, cable-managed and tested by our own technicians." },
  { title: "Premium components", text: "Quality parts chosen for performance and reliability, not just the spec sheet." },
  { title: "Fair prices", text: "Builds matched to your budget, without cutting corners on the parts that matter." },
]

export default function WhatSetsUsApart() {
  return (
    <div className="bg-rakitin-orange text-rakitin-bg">
      <div className="mx-auto max-w-[1600px] px-5 py-24 lg:px-10 lg:py-32">
        <h2 className="sr-only">Why Rakitinlah.id</h2>
        <p className="max-w-[16ch] font-ttSquares text-[11vw] leading-[0.9] tracking-tight lg:text-[6.5vw]">
          Every PC built by hand, one at a time.
        </p>
        <dl className="mt-16 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4">
          {points.map((p) => (
            <div key={p.title} className="border-t-2 border-rakitin-bg pt-5">
              <dt className="text-xl font-semibold">{p.title}</dt>
              <dd className="mt-2 leading-relaxed text-rakitin-bg/80">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
