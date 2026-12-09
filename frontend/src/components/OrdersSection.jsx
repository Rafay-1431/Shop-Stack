import { Link } from 'react-router-dom';
import { useGetMyOrdersQuery } from '../features/api/apiSlice';

const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  shipped: 'bg-sky-100 text-sky-800 border-sky-200',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export default function OrdersSection() {
  const token = localStorage.getItem('access_token');

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyOrdersQuery(undefined, {
    skip: !token,
  });

  const orders = data?.orders || [];

  if (!token) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-bold text-slate-900">Order History</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to view your placed orders and live delivery status.
        </p>
        <Link
          to="/auth"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition"
        >
          Login to View Orders
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Your Orders</h2>
          <p className="text-sm text-slate-500">
            Track order statuses and purchased items.
          </p>
        </div>

        <button
          type="button"
          onClick={refetch}
          disabled={isFetching}
          className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
        >
          {isFetching ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-xl border border-slate-200 bg-slate-50 animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error?.data?.error || 'Could not load your orders.'}
        </div>
      )}

      {!isLoading && !isError && orders.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
          <p className="text-sm font-medium text-slate-800">No orders placed yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Once you check out from your cart, your orders will appear here.
          </p>
          <Link
            to="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            Shop Products
          </Link>
        </div>
      )}

      {!isLoading && !isError && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusKey = (order.status || 'pending').toLowerCase();
            const badgeClass =
              STATUS_STYLES[statusKey] || 'bg-slate-100 text-slate-700 border-slate-200';
            const lineItems = order.order_items || [];
            const formattedDate = order.created_at
              ? new Date(order.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : '';

            return (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 p-4 sm:p-5 hover:border-slate-300 transition"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Order #{String(order.id).slice(0, 8)}
                      {formattedDate ? ` • ${formattedDate}` : ''}
                    </p>
                    <p className="mt-1 text-base font-bold text-slate-900">
                      Total: ${Number(order.total_amount || 0).toFixed(2)}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
                  >
                    {order.status || 'pending'}
                  </span>
                </div>

                {order.shipping_address && (
                  <p className="mt-3 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">Ship to:</span>{' '}
                    {order.shipping_address}
                  </p>
                )}

                {lineItems.length > 0 && (
                  <ul className="mt-3 divide-y divide-slate-100 rounded-lg bg-slate-50 px-3.5 py-2">
                    {lineItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between py-1.5 text-xs sm:text-sm"
                      >
                        <span className="text-slate-700">
                          {item.product?.name || 'Product'}{' '}
                          <span className="text-slate-400">× {item.quantity}</span>
                        </span>
                        <span className="font-medium text-slate-900">
                          ${(Number(item.price_at_purchase || 0) * Number(item.quantity || 1)).toFixed(2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}