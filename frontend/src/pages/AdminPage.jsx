import { useState } from 'react';
import {
  useCreateProductMutation,
  useUpdateOrderStatusMutation,
} from '../features/api/apiSlice';

const ORDER_STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];

export default function AdminPage() {
  // Create Product form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('electronics');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('10');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');

  // Update Order Status form state
  const [orderId, setOrderId] = useState('');
  const [status, setStatus] = useState('shipped');

  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateOrderStatus, { isLoading: isUpdatingOrder }] = useUpdateOrderStatusMutation();

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');

    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        price: Number(price),
        stock_quantity: parseInt(stockQuantity, 10),
        description: description.trim(),
        image_url: imageUrl.trim() || null,
      };

      const res = await createProduct(payload).unwrap();
      setFeedback(
        `Product "${res?.product?.name || payload.name}" created successfully.`
      );

      setName('');
      setPrice('');
      setStockQuantity('10');
      setImageUrl('');
      setDescription('');
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Failed to create product. Admin access required.');
    }
  };

  const handleUpdateOrderStatus = async (e) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');

    if (!orderId.trim()) {
      setErrorMsg('Please enter a valid Order ID.');
      return;
    }

    try {
      const res = await updateOrderStatus({
        orderId: orderId.trim(),
        status,
      }).unwrap();

      setFeedback(
        res?.message || `Order ${orderId.trim()} updated to "${status}".`
      );
      setOrderId('');
    } catch (err) {
      setErrorMsg(err?.data?.error || 'Failed to update order status.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Store Management
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add new catalog products and update customer order fulfillment statuses.
          </p>
        </div>

        {feedback && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Create Product Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Create Product</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Invalidates the Products cache so new items appear right away.
            </p>

            <form onSubmit={handleCreateProduct} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  placeholder="Wireless Mechanical Keyboard"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  >
                    <option value="electronics">Electronics</option>
                    <option value="fashion">Fashion</option>
                    <option value="home">Home</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="49.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Image URL (optional)
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/product.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Short product details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isCreating}
                className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
              >
                {isCreating ? 'Creating Product...' : 'Create Product'}
              </button>
            </form>
          </section>

          {/* Update Order Status Card */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Update Order Status</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Change an order to pending, shipped, delivered, or cancelled.
            </p>

            <form onSubmit={handleUpdateOrderStatus} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Order ID
                </label>
                <input
                  type="text"
                  placeholder="Paste order UUID"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  New Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 capitalize focus:border-slate-900 focus:outline-none"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st} className="capitalize">
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isUpdatingOrder}
                className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
              >
                {isUpdatingOrder ? 'Updating Status...' : 'Update Order Status'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}