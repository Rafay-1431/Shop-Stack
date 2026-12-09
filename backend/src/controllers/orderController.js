const { supabase } = require('../config/supabase');

// POST /api/orders/checkout -> { shipping_address }
const checkoutOrder = async (req, res, next) => {
  try {
    const { shipping_address } = req.body || {};

    if (typeof shipping_address !== 'string' || !shipping_address.trim() || shipping_address.trim().length > 500) {
      return res.status(400).json({
        success: false,
        error: 'A valid shipping address (up to 500 characters) is required',
      });
    }

    const { data: order, error } = await supabase.rpc('checkout_cart_atomic', {
      p_user_id: req.user.id,
      p_shipping_address: shipping_address.trim(),
    });

    if (error) {
      console.error('[Checkout Error]:', error);
      const isBusinessError = error.code === 'P0001';
      return res.status(isBusinessError ? 409 : 500).json({
        success: false,
        error: isBusinessError
          ? 'Checkout could not be completed. Check your cart and available stock.'
          : 'Checkout failed',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order,
    });
  } catch (err) {
    return next(err);
  }
};

const getMyOrders = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, product:products(name))')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[Orders Query Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to load orders' });
    }

    return res.status(200).json({ success: true, orders: data || [] });
  } catch (error) {
    console.error('[Orders Query Error]:', error);
    return res.status(500).json({ success: false, error: 'Failed to load orders' });
  }
};

module.exports = { checkoutOrder, getMyOrders };