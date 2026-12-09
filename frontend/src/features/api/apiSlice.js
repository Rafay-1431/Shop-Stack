import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const baseUrl = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    const url = typeof args === 'string' ? args : args.url;
    const isProtectedRoute =
      url.startsWith('/cart') || url.startsWith('/orders') || url.startsWith('/admin');
    if (result.error?.status === 401 && isProtectedRoute) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('auth_user');
      api.dispatch(apiSlice.util.resetApiState());
    }

    return result;
  },
  tagTypes: ['Products', 'Cart', 'Orders'],
  endpoints: (builder) => ({
    // Auth
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    signup: builder.mutation({
      query: (userData) => ({
        url: '/auth/signup',
        method: 'POST',
        body: userData,
      }),
    }),

    // Products (search, category, minPrice, maxPrice, sort, page, limit)
    getProducts: builder.query({
      query: (params = {}) => ({
        url: '/products',
        params,
      }),
      providesTags: ['Products'],
    }),
    getProductById: builder.query({
      query: (id) => `/products/${id}`,
    }),

    // Cart
    getCart: builder.query({
      query: () => '/cart',
      providesTags: ['Cart'],
    }),
    addToCart: builder.mutation({
      query: (item) => ({
        url: '/cart',
        method: 'POST',
        body: item, // { product_id, quantity }
      }),
      invalidatesTags: ['Cart'],
    }),
    removeFromCart: builder.mutation({
      query: (itemId) => ({
        url: `/cart/${itemId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),

    // Orders & Checkout
    getMyOrders: builder.query({
      query: () => '/orders',
      providesTags: ['Orders'],
    }),
    checkoutOrder: builder.mutation({
      query: (body) => ({
        url: '/orders/checkout',
        method: 'POST',
        body, // { shipping_address }
      }),
      invalidatesTags: ['Cart', 'Orders', 'Products'],
    }),

    // Contact
    submitContact: builder.mutation({
      query: (formData) => ({
        url: '/contact',
        method: 'POST',
        body: formData,
      }),
    }),

    // Admin
    checkAdminAccess: builder.query({
      query: () => '/admin/access',
      keepUnusedDataFor: 0,
    }),
    createProduct: builder.mutation({
      query: (productData) => ({
        url: '/admin/products',
        method: 'POST',
        body: productData,
      }),
      invalidatesTags: ['Products'],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ orderId, status }) => ({
        url: `/admin/orders/${orderId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      // Refresh both Orders list and Products stock counts
      invalidatesTags: (result, _error, { status }) => {
        if (!result) return [];
        return status === 'cancelled'
          ? ['Orders', 'Products', 'Cart']
          : ['Orders', 'Products'];
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetCartQuery,
  useAddToCartMutation,
  useRemoveFromCartMutation,
  useGetMyOrdersQuery,
  useCheckoutOrderMutation,
  useSubmitContactMutation,
  useCheckAdminAccessQuery,
  useCreateProductMutation,
  useUpdateOrderStatusMutation,
} = apiSlice;