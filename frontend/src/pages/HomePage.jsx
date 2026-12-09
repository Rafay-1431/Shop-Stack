import { Link } from 'react-router-dom';
import { useGetProductsQuery } from '../features/api/apiSlice';

export default function HomePage() {
  const { data, isLoading, isError } = useGetProductsQuery({
    page: 1,
    limit: 4,
    sort: 'newest',
  });

  const featuredProducts = data?.products || [];

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Full-Stack Storefront
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 max-w-2xl">
            Everyday essentials, fast checkout, live stock tracking.
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-xl">
            Browse curated products, filter by category or price, and place orders backed by Express, Supabase, and RTK Query.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Browse Products
            </Link>
            <Link
              to="/about"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Featured / Latest Products */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Latest Arrivals</h2>
          <Link to="/products" className="text-sm font-medium text-slate-700 hover:text-slate-900 underline">
            View all
          </Link>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-48 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            Could not load featured products right now.
          </div>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 mb-3">
                    {product.category}
                  </span>
                  <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                    {product.description || 'Quality item ready for dispatch.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900">
                    ${Number(product.price).toFixed(2)}
                  </span>
                  <Link
                    to="/products"
                    className="text-xs font-semibold text-slate-900 hover:underline"
                  >
                    Shop →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}