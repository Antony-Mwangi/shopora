'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Store } from 'lucide-react';

const navLinks: { label: string; href: string }[] = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="#home" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102A43]">
            <Store className="h-5 w-5 text-[#22C55E]" />
          </span>
          <span className="text-xl font-bold tracking-tight text-[#102A43]">
            Shopora
          </span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#16A34A]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-[#102A43] transition-colors hover:bg-[#F8FAFC]"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-[#16A34A] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#102A43] transition-colors hover:bg-[#F8FAFC] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-6 pt-2 md:hidden">
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#F0FDF4] hover:text-[#16A34A]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-[#102A43] transition-colors hover:bg-[#F8FAFC]"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setIsOpen(false)}
              className="rounded-lg bg-[#16A34A] px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}