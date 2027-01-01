'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Store, Mail, MapPin } from 'lucide-react';

const quickLinks: { label: string; href: string }[] = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

const featureLinks: string[] = [
  'Inventory Management',
  'Custom Categories',
  'Sales Recording',
  'Stock Monitoring',
  'Sales Reports',
  'Business Dashboard',
];

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setYear(new Date().getFullYear());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <footer id="contact" className="bg-[#102A43] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="#home" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <Store className="h-5 w-5 text-[#22C55E]" />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                Shopora
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              A multi-tenant shop management platform that helps shop owners
              manage inventory, record sales and understand their business
              performance.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-[#22C55E]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Features
            </h3>
            <ul className="mt-4 space-y-2.5">
              {featureLinks.map((feature) => (
                <li key={feature}>
                  <Link
                    href="#features"
                    className="text-sm text-slate-400 transition-colors hover:text-[#22C55E]"
                  >
                    {feature}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3">
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>support@shopora.example</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                <span>Nairobi, Kenya</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-slate-400">
            © {year ?? ''} Shopora. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="text-xs text-slate-400 transition-colors hover:text-[#22C55E]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-slate-400 transition-colors hover:text-[#22C55E]"
            >
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}