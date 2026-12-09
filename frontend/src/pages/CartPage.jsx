import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  useGetCartQuery,
  useRemoveFromCartMutation,
  useCheckoutOrderMutation,
} from '../features/api/apiSlice';

export default function CartPage() {
  const [shippingAddress, setShippingAddress] = useState('');
  const [orderSuccess, setOrderSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const navigate = useNavigate();
  const token = localStorage.getItem('access_token');

  const {
    data: cartData,
    isLoading,
    isError,
    error: cartError,
  } = useGetCartQuery(undefined, {
    skip: !token,
  });

  const [removeFromCart, { isLoading: isRemoving }] = useRemoveFromCartMutation();
  const [checkoutOrder, { isLoading: isCheckingOut }] = useCheckoutOrderMutation();

  const items = cartData?.items || [];
  const subtotal = Number(cartData?.subtotal ?? 0);

  const handleRemove = async (itemId) => {
    setActionError('');
    setOrderSuccess('');
    try {
      await removeFromCart(itemId).unwrap();
    } catch (err) {
      setActionError(err?.data?.error || 'Could not remove item from cart.');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setActionError('');
    setOrderSuccess('');

    if (!shippingAddress.trim()) {
      setActionError('Please enter a shipping address.');
      return;
    }

    try {
      const res = await checkoutOrder({
        shipping_address: shippingAddress.trim(),
      }).unwrap();

      setShippingAddress('');
      setOrderSuccess(
        res?.order?.id
          ? `Order placed! Order ID: ${res.order.id}`
          : 'Order placed successfully!'
      );
    } catch (err) {
      setActionError(err?.data?.error || 'Checkout failed. Please try again.');
    }
  };

  if (!token) {
    return (
      <div className="bg-slate-50 min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h1 className="text-xl font-bold text-slate-900">Sign in to view your cart</h1>
          <p className="mt-2 text-sm text-slate-500">
            Your saved cart items and checkout are tied to your account.
          </p>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Your Cart</h1>
          <Link to="/products" className="text-sm font-medium text-slate-700 hover:text-slate-900 underline">
            Continue shopping
          </Link>
        </div>

        {orderSuccess && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {orderSuccess}
          </div>
        )}

        {actionError && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {actionError}
          </div>
        )}

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
            Loading cart items...
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {cartError?.data?.error || 'Failed to load cart.'}
          </div>
        )}

        {!isLoading && !isError && items.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <p className="text-base font-medium text-slate-800">Your cart is empty.</p>
            <p className="mt-1 text-sm text-slate-500">
              Add products from the catalog to start an order.
            </p>
            <Link
              to="/products"
              className="mt-5 inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Browse Products
            </Link>
          </div>
        )}

        {!isLoading && !isError && items.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const product = item.product || {};
                const unitPrice = Number(product.price || 0);
                const lineTotal = unitPrice * Number(item.quantity || 1);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-center gap-4">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name || 'Product'}
                          className="h-16 w-16 rounded-xl object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100 text-xs font-medium text-slate-500">
                          No Img
                        </div>
                      )}

                      <div>
                        <h2 className="text-base font-semibold text-slate-900">
                          {product.name || 'Product'}
                        </h2>
                        <p className="text-sm text-slate-500">
                          ${unitPrice.toFixed(2)} × {item.quantity}
                        </p>
                        {typeof product.stock_quantity === 'number' && (
                          <p className="text-xs text-slate-400 mt-0.5">
                            In stock: {product.stock_quantity}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="text-base font-bold text-slate-900">
                        ${lineTotal.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        disabled={isRemoving}
                        onClick={() => handleRemove(item.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 transition"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Checkout Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

              <div className="mt-4 space-y-2 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Items</span>
                  <span>{items.reduce((acc, i) => acc + Number(i.quantity || 0), 0)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
              </div>

              <form onSubmit={handleCheckout} className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Shipping Address
                  </label>
                  <textarea
                    rows={3}
                    placeholder="House / Street, Area, City"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
                >
                  {isCheckingOut ? 'Placing Order...' : 'Place Order'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}