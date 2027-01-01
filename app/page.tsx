// app/page.tsx
'use client';

import Link from 'next/link';
import {
  ArrowRight,
  TrendingUp,
  Package,
  AlertTriangle,
  ShoppingCart,
  BarChart3,
  ShieldCheck,
  ReceiptText,
  LineChart,
  Boxes,
  Tags,
  PackageSearch,
  LayoutDashboard,
  UserPlus,
  PackagePlus,
  Rocket,
  Sparkles,
  Wrench,
  Cpu,
  Shirt,
  Store,
  ShoppingBasket,
  Check,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const recentSales: { item: string; qty: number; total: string; time: string }[] = [
  { item: 'Glow Serum 30ml', qty: 2, total: 'KSh 3,600', time: '2 min ago' },
  { item: 'Matte Lipstick', qty: 1, total: 'KSh 1,200', time: '14 min ago' },
  { item: 'Cordless Drill', qty: 1, total: 'KSh 8,500', time: '32 min ago' },
];

const chartBars: number[] = [40, 65, 45, 80, 55, 90, 70];

const values: { icon: React.ComponentType<{ className?: string }>; title: string; description: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Stay in Control',
    description:
      'Know what products you have and how much stock remains — at a glance, anytime.',
  },
  {
    icon: ReceiptText,
    title: 'Record Every Sale',
    description:
      'Keep accurate records of daily transactions so nothing slips through the cracks.',
  },
  {
    icon: LineChart,
    title: 'Understand Your Business',
    description:
      'Use reports to monitor sales and business performance and make smarter decisions.',
  },
];

const features: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  points: string[];
}[] = [
  {
    icon: Boxes,
    title: 'Inventory Management',
    points: ['Add and update products', 'Track available stock', 'Monitor low-stock products'],
  },
  {
    icon: Tags,
    title: 'Custom Categories',
    points: [
      'Create categories based on the products your shop sells',
      'Organize products into categories and subcategories',
      'Manage your own category structure',
    ],
  },
  {
    icon: ReceiptText,
    title: 'Sales Recording',
    points: [
      'Record customer purchases',
      'Add multiple products to a sale',
      'Automatically calculate totals',
      'Keep a history of transactions',
    ],
  },
  {
    icon: PackageSearch,
    title: 'Stock Monitoring',
    points: [
      'Automatically update stock after sales',
      'Record stock adjustments',
      'Identify products that need restocking',
    ],
  },
  {
    icon: BarChart3,
    title: 'Sales Reports',
    points: [
      'View daily, weekly and monthly sales',
      'Identify best-selling products',
      'Monitor estimated gross profit',
    ],
  },
  {
    icon: LayoutDashboard,
    title: 'Business Dashboard',
    points: [
      'View important business statistics',
      'Access recent transactions',
      'Monitor inventory and sales performance',
    ],
  },
];

const steps: {
  icon: React.ComponentType<{ className?: string }>;
  number: string;
  title: string;
  description: string;
}[] = [
  {
    icon: UserPlus,
    number: '01',
    title: 'Create Your Account',
    description: 'Register and set up your shop in minutes.',
  },
  {
    icon: PackagePlus,
    number: '02',
    title: 'Add Your Products',
    description: 'Create your own categories and add the products you sell.',
  },
  {
    icon: Rocket,
    number: '03',
    title: 'Start Managing Your Shop',
    description: 'Record sales, monitor inventory and track business performance.',
  },
];

const businesses: { icon: React.ComponentType<{ className?: string }>; name: string }[] = [
  { icon: Sparkles, name: 'Cosmetics & Beauty Shops' },
  { icon: Wrench, name: 'Hardware Stores' },
  { icon: Cpu, name: 'Electronics Shops' },
  { icon: Shirt, name: 'Clothing & Fashion Shops' },
  { icon: Store, name: 'General Retail Shops' },
  { icon: ShoppingBasket, name: 'Supermarkets & Mini-Marts' },
];

const freeBenefits: string[] = [
  'No payment or credit card required',
  'Full access to shop management features',
  'No trial expiration or upgrade deadline',
  'No hidden charges',
];

/* ------------------------------------------------------------------ */
/*  Shared UI                                                          */
/* ------------------------------------------------------------------ */

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: 'green' | 'navy' | 'amber';
}) {
  const accentClasses: Record<'green' | 'navy' | 'amber', string> = {
    green: 'bg-[#F0FDF4] text-[#16A34A]',
    navy: 'bg-slate-100 text-[#102A43]',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3">
      <span
        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${accentClasses[accent]}`}
      >
        {icon}
      </span>
      <p className="mt-2 text-[11px] font-medium text-[#64748B]">{label}</p>
      <p className="text-sm font-bold text-[#102A43]">{value}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F0FDF4] to-white"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-24">
        {/* Left: Copy */}
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#16A34A] ring-1 ring-inset ring-[#22C55E]/20">
            <TrendingUp className="h-3.5 w-3.5" />
            Smart shop management
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#102A43] sm:text-5xl lg:text-[3.25rem]">
            Manage Your Shop.{' '}
            <span className="text-[#16A34A]">Track Your Sales.</span>{' '}
            Grow Your Business.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-[#64748B]">
            Shopora gives you the tools to manage your inventory, record sales
            and understand your business performance — all from one simple
            platform.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-6 py-3 text-base font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-base font-semibold text-[#102A43] transition-all hover:border-[#22C55E] hover:bg-[#F0FDF4] focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2"
            >
              Explore Features
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#64748B]">
            Free to use • No payment required
          </p>
        </div>

        {/* Right: Dashboard preview */}
        <div className="relative">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/60 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
                  Dashboard Preview
                </p>
                <p className="text-lg font-bold text-[#102A43]">Shop Overview</p>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-xs font-medium text-[#16A34A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                Illustrative
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <StatCard
                icon={<ShoppingCart className="h-4 w-4" />}
                label="Total Sales"
                value="KSh 248,500"
                accent="green"
              />
              <StatCard
                icon={<Package className="h-4 w-4" />}
                label="In Stock"
                value="1,284"
                accent="navy"
              />
              <StatCard
                icon={<AlertTriangle className="h-4 w-4" />}
                label="Low Stock"
                value="12 items"
                accent="amber"
              />
            </div>

            <div className="mt-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-[#102A43]">
                  <BarChart3 className="h-4 w-4 text-[#16A34A]" />
                  Sales Performance
                </p>
                <span className="text-xs text-[#64748B]">Last 7 days</span>
              </div>
              <div className="flex h-28 items-end justify-between gap-2">
                {chartBars.map((height, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-gradient-to-t from-[#16A34A] to-[#22C55E] transition-all duration-300"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-[#102A43]">Recent Sales</p>
              <ul className="space-y-2">
                {recentSales.map((sale) => (
                  <li
                    key={sale.item}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-white px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#1E293B]">
                        {sale.item}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Qty {sale.qty} • {sale.time}
                      </p>
                    </div>
                    <span className="ml-2 shrink-0 text-sm font-semibold text-[#16A34A]">
                      {sale.total}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-10 -z-10 h-64 w-64 rounded-full bg-[#22C55E]/10 blur-3xl" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Value Proposition                                                  */
/* ------------------------------------------------------------------ */

function ValueProposition() {
  return (
    <section id="about" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
            Everything Your Shop Needs to Stay Organized
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#64748B]">
            Shopora helps business owners gain better control over their daily
            operations — from inventory and products to sales and reports.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="rounded-2xl border border-slate-100 bg-[#F8FAFC] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#22C55E]/30 hover:shadow-lg hover:shadow-slate-200/60"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#102A43]">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Features                                                           */
/* ------------------------------------------------------------------ */

function FeaturesSection() {
  return (
    <section id="features" className="bg-[#F8FAFC] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
            Powerful Tools. Simple Shop Management.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#64748B]">
            Everything you need to run your shop more efficiently, in one clean
            and easy-to-use platform.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#22C55E]/30 hover:shadow-lg hover:shadow-slate-200/60"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#102A43]">
                  {feature.title}
                </h3>
                <ul className="mt-3 space-y-1.5">
                  {feature.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm leading-relaxed text-[#64748B]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E]" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  How It Works                                                       */
/* ------------------------------------------------------------------ */

function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
            Get Your Shop Running in Three Simple Steps
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#64748B]">
            No complicated setup. No technical skills required. Just a simple
            path to better shop management.
          </p>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3">
          <div className="absolute left-1/2 top-16 hidden h-0.5 w-2/3 -translate-x-1/2 bg-gradient-to-r from-[#22C55E]/20 via-[#22C55E]/50 to-[#22C55E]/20 md:block" />

          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative text-center">
                <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#102A43] text-[#22C55E] shadow-lg">
                  <Icon className="h-7 w-7" />
                </div>
                <span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-[#16A34A]">
                  Step {step.number}
                </span>
                <h3 className="mt-1 text-lg font-semibold text-[#102A43]">
                  {step.title}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#64748B]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Business Types                                                     */
/* ------------------------------------------------------------------ */

function BusinessTypes() {
  return (
    <section className="bg-[#F0FDF4] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
            One Platform. Different Types of Shops.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#64748B]">
            Shopora does not force businesses to use predefined product
            categories. Every shop owner creates categories that match their
            business — while all businesses use the same platform with separate
            products, categories, inventory and sales records.
          </p>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.map((business) => {
            const Icon = business.icon;
            return (
              <div
                key={business.name}
                className="flex items-center gap-4 rounded-2xl border border-[#22C55E]/20 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#22C55E]/50 hover:shadow-md"
              >
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-[#102A43]">
                  {business.name}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm text-[#64748B]">
          Each shop manages its own data independently — your products, sales
          and reports stay private to your business.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Free access                                                        */
/* ------------------------------------------------------------------ */

function PricingSection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-[#F8FAFC] shadow-sm">
          <div className="grid gap-0 md:grid-cols-2">
            {/* Left */}
            <div className="p-8 sm:p-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#16A34A]">
                <Check className="h-3.5 w-3.5" />
                Free Forever
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#102A43] sm:text-4xl">
                Start Managing Your Shop for Free
              </h2>
              <p className="mt-4 leading-relaxed text-[#64748B]">
                Shopora is completely free to use. Create your shop and get
                full access to every management feature without a trial,
                payment, or upgrade deadline.
              </p>
              <ul className="mt-6 space-y-3">
                {freeBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm text-[#1E293B]"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-6 py-3 text-base font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2"
              >
                Start Using Shopora Free
              </Link>
            </div>

            {/* Right */}
            <div className="flex flex-col justify-center bg-[#102A43] p-8 text-white sm:p-10">
              <h3 className="mt-4 text-2xl font-bold">
                Everything you need, free
              </h3>
              <p className="mt-3 leading-relaxed text-slate-300">
                Manage inventory, record sales, track reports, and organize your
                staff with no recurring charges or upgrade fees.
              </p>
              <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-slate-300">Access</p>
                <p className="text-lg font-semibold text-[#22C55E]">
                  Full access, always free
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  No payment details required
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Final CTA                                                          */
/* ------------------------------------------------------------------ */

function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-[#102A43] py-20 sm:py-24">
      <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#22C55E]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-[#22C55E]/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Take Control of Your Shop Today.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-slate-300">
          Spend less time worrying about stock and sales records. Let Shopora
          help you organize your business.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/register"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#16A34A]/20 transition-all hover:bg-[#15803D] hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:ring-offset-2 focus:ring-offset-[#102A43]"
          >
            Get Started Free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-400">
          Free to use • No payment required
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <ValueProposition />
      <FeaturesSection />
      <HowItWorks />
      <BusinessTypes />
      <PricingSection />
      <FinalCTA />
      <Footer />
    </main>
  );
}