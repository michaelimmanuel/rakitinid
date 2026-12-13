'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import Image from 'next/image'

const menuItems = [
  { href: "/#prebuild", label: "Pre-built PCs" },
  { href: "/#maintenance", label: "Maintenance" },
  { href: "/#whatSetsUsApart", label: "Why us" },
  { href: "/#contact", label: "Visit the store" },
]

export default function NavBar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/10 bg-rakitin-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-6 px-5 lg:px-10">
        <Link href="/" className="shrink-0">
          <Image src="/rakitin-logo.png" alt="Rakitinlah.id home" width={150} height={40} />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-rakitin-orange"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#pcBuilder"
            className="ml-3 rounded-full bg-rakitin-orange px-4 py-2 text-sm font-semibold text-rakitin-bg transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Build your PC
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-md p-2 text-white/80 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-rakitin-orange md:hidden"
          aria-expanded={isOpen}
        >
          <span className="sr-only">{isOpen ? "Close menu" : "Open menu"}</span>
          {isOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-1 border-t border-white/10 px-5 pb-4 pt-2 md:hidden">
          {[...menuItems, { href: "/#pcBuilder", label: "Build your PC" }].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2 text-base font-medium text-white/80 hover:bg-white/5 hover:text-white"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  )
}
