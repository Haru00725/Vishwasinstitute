"use client";
import { useState } from "react";
import Link from "next/link";
import { institute } from "@/lib/data";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4efe9] bg-white/95 backdrop-blur">
      <nav className="wrap flex items-center justify-between gap-3 py-2.5">
        <Link href="/" className="flex items-center gap-2.5 text-base font-bold text-forest sm:text-lg">
          <img
            src="/images/logo.png"
            alt={institute.name}
            className="h-10 w-10 rounded-full bg-white object-contain p-0.5 ring-1 ring-[#dcebe3]"
          />
          <span className="truncate">{institute.name}</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
          <Link href="/" className="hover:text-forest">Home</Link>
          <Link href="/#about" className="hover:text-forest">About</Link>
          <Link href="/#courses" className="hover:text-forest">Courses</Link>
          <Link href="/apply" className="hover:text-forest">Apply</Link>
          <Link href="/#contact" className="hover:text-forest">Contact</Link>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/apply" className="btn-navy hidden !min-h-[38px] !px-4 !py-2 text-sm sm:inline-flex">
            Apply Now →
          </Link>
          <Link
            href="/admin"
            title="Staff Login"
            className="grid h-10 place-items-center rounded-md border border-[#d6e5dd] px-3.5 text-xs font-semibold text-forest hover:bg-mintSoft"
          >
            Admin
          </Link>
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(v => !v)}
            className="grid h-10 w-10 place-items-center rounded-md border border-[#d6e5dd] text-forest md:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-[#e4efe9] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            <Link href="/" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-mintSoft">Home</Link>
            <Link href="/#about" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-mintSoft">About</Link>
            <Link href="/#courses" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-mintSoft">Courses</Link>
            <Link href="/apply" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-mintSoft">Apply for Admission</Link>
            <Link href="/#contact" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 hover:bg-mintSoft">Contact</Link>
          </div>
        </div>
      )}
    </header>
  );
}
