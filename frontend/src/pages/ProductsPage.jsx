import { useState } from 'react';
import { useGetProductsQuery, useAddToCartMutation } from '../features/api/apiSlice';

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, error } = useGetProductsQuery({
    search,
    category,
    page,
    limit: 8,
  });

  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();

  const handleAdd = async (product_id) => {
    try {
      await addToCart({ product_id, quantity: 1 }).unwrap();
      alert('Added to cart!');
    } catch (err) {
      alert(err?.data?.error || 'Please login first to add items to cart');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-52 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Error: {error?.data?.error || 'Failed to load products'}
        </div>
      </div>
    );
  }

  const { products = [], pagination = {} } = data || {};
  const currentPage = pagination.currentPage || 1;
  const totalPages = pagination.totalPages || 1;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Products</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Search, filter by category, and add items to your cart.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-60 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="electronics">Electronics</option>
              <option value="fashion">Fashion</option>
            </select>
          </div>
        </div>

        {isFetching && (
          <p className="mb-4 text-xs font-medium text-slate-500">Updating products...</p>
        )}

        {/* Empty State */}
        {products.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <p className="text-base font-medium text-slate-800">No matching products found.</p>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search keyword or reset the category filter.
            </p>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => {
              const outOfStock = Number(p.stock_quantity) < 1;

              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">
                        {p.category}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          outOfStock ? 'text-rose-600' : 'text-emerald-700'
                        }`}
                      >
                        Stock: {p.stock_quantity}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
                      {p.name}
                    </h3>
                    {p.description && (
                      <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                        {p.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-lg font-bold text-slate-900">
                      ${Number(p.price).toFixed(2)}
                    </span>

                    <button
                      type="button"
                      disabled={isAdding || outOfStock}
                      onClick={() => handleAdd(p.id)}
                      className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 transition"
                    >
                      {outOfStock ? 'Out of Stock' : isAdding ? 'Adding...' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
          >
            Prev
          </button>

          <span className="text-sm font-medium text-slate-700">
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}