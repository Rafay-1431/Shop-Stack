const { supabase } = require('../config/supabase');

const ALLOWED_STATUSES = ['pending', 'shipped', 'delivered', 'cancelled'];
const ALLOWED_TRANSITIONS = {
  pending: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

const getAllOrders = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, product:products(name))')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[Admin Orders Query Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to load orders' });
    }

    return res.status(200).json({ success: true, orders: data || [] });
  } catch (error) {
    console.error('[Admin Orders Query Error]:', error);
    return res.status(500).json({ success: false, error: 'Failed to load orders' });
  }
};

// PATCH /api/admin/orders/:id/status -> { status }
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const { data: currentOrder, error: lookupError } = await supabase
      .from('orders')
      .select('id, status')
      .eq('id', id)
      .maybeSingle();

    if (lookupError) {
      console.error('[Order Status Lookup Error]:', lookupError);
      return res.status(500).json({ success: false, error: 'Failed to load order' });
    }
    if (!currentOrder) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    if (!ALLOWED_TRANSITIONS[currentOrder.status]?.includes(status)) {
      return res.status(409).json({
        success: false,
        error: `Cannot change order status from "${currentOrder.status}" to "${status}"`,
      });
    }

    if (status === 'cancelled') {
      const { data: order, error } = await supabase.rpc('cancel_order_atomic', {
        p_order_id: id,
      });

      if (error) {
        console.error('[Order Cancellation Error]:', error);
        const isBusinessError = error.code === 'P0001';
        return res.status(isBusinessError ? 409 : 500).json({
          success: false,
          error: isBusinessError ? 'Order could not be cancelled' : 'Failed to cancel order',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Order cancelled and stock restored',
        order,
      });
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .eq('status', currentOrder.status)
      .select()
      .maybeSingle();

    if (error) {
      console.error('[Order Status Update Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to update order status' });
    }
    if (!data) {
      return res.status(409).json({ success: false, error: 'Order status changed; reload and try again' });
    }

    return res.status(200).json({
      success: true,
      message: `Order status updated to "${status}"`,
      order: data,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAllOrders, updateOrderStatus };