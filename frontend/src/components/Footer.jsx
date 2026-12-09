import { Link } from 'react-router-dom';

const STORE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/cart', label: 'Cart & Checkout' },
];

const INFO_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Support' },
  { to: '/auth', label: 'Login / Signup' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="lg:col-span-2">
            <Link to="/" className="text-lg font-bold tracking-tight text-slate-900">
              ShopStack
            </Link>
            <p className="mt-2 max-w-sm text-sm text-slate-500 leading-relaxed">
              Modern e-commerce storefront powered by React, Tailwind CSS, RTK Query, Express.js, and Supabase.
            </p>
          </div>

          {/* Store Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Store
            </h3>
            <ul className="mt-3 space-y-2">
              {STORE_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-slate-600 hover:text-slate-900 transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Company
            </h3>
            <ul className="mt-3 space-y-2">
              {INFO_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-slate-600 hover:text-slate-900 transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
          <p>© {year} ShopStack. All rights reserved.</p>
          <p>React • RTK Query • Express • Supabase</p>
        </div>
      </div>
    </footer>
  );
}