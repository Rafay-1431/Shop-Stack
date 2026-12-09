import { Link } from 'react-router-dom';

const HIGHLIGHTS = [
  {
    title: 'Real-Time Stock Checks',
    desc: 'Orders verify available inventory before deducting stock so customers never get stuck after checkout.',
  },
  {
    title: 'Server-Verified Auth & Roles',
    desc: 'User sessions are verified on the Express backend with role checks separating customers from admins.',
  },
  {
    title: 'Cached & Synced UI',
    desc: 'RTK Query keeps product listings and cart counts synchronized without manual state boilerplate.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            About ShopStack
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Built for speed, reliability, and clear order tracking.
          </h1>
          <p className="mt-4 text-slate-600 leading-relaxed">
            ShopStack pairs a responsive React and Tailwind storefront with an Express.js API layer and Supabase PostgreSQL storage. Every cart update, checkout, and support message flows through validated endpoints with clear feedback.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <h2 className="text-base font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Explore Catalog
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}