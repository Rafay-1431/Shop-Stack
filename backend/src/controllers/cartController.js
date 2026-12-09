const { supabase } = require('../config/supabase');

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        id,
        quantity,
        product:products (
          id,
          name,
          price,
          stock_quantity,
          image_url
        )
      `)
      .eq('user_id', req.user.id);

    if (error) {
      console.error('[Cart Query Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to load cart' });
    }

    const subtotal = (data || []).reduce((sum, item) => {
      const price = Number(item.product?.price || 0);
      return sum + price * item.quantity;
    }, 0);

    return res.status(200).json({
      success: true,
      items: data,
      subtotal: Number(subtotal.toFixed(2)),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to load cart' });
  }
};

// POST /api/cart  -> { product_id, quantity }
const addOrUpdateCartItem = async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body || {};
    const validQuantity =
      (typeof quantity === 'number' && Number.isSafeInteger(quantity)) ||
      (typeof quantity === 'string' && /^[1-9]\d*$/.test(quantity));
    const qty = validQuantity ? Number(quantity) : NaN;

    if (typeof product_id !== 'string' || !product_id.trim() || !validQuantity || qty < 1) {
      return res.status(400).json({ success: false, error: 'Valid product_id and quantity (>= 1) required' });
    }

    // Check product existence and stock
    const { data: product, error: prodError } = await supabase
      .from('products')
      .select('id, name, stock_quantity')
      .eq('id', product_id.trim())
      .maybeSingle();

    if (prodError) {
      console.error('[Cart Product Query Error]:', prodError);
      return res.status(500).json({ success: false, error: 'Could not verify product availability' });
    }
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Check if item already exists in user's cart
    const { data: existing, error: existingError } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', req.user.id)
      .eq('product_id', product_id.trim())
      .maybeSingle();

    if (existingError) {
      console.error('[Cart Item Query Error]:', existingError);
      return res.status(500).json({ success: false, error: 'Could not update cart item' });
    }

    const currentQuantity = Number(existing?.quantity || 0);
    if (!Number.isSafeInteger(currentQuantity) || currentQuantity < 0) {
      return res.status(500).json({ success: false, error: 'Cart item has an invalid quantity' });
    }

    const requestedQuantity = currentQuantity + qty;
    const availableStock = Number(product.stock_quantity);
    if (!Number.isSafeInteger(availableStock) || requestedQuantity > availableStock) {
      return res.status(409).json({
        success: false,
        error: `Only ${Number.isFinite(availableStock) ? availableStock : 0} unit(s) available in stock`,
      });
    }

    if (existing) {
      const { data: updated, error: updateError } = await supabase
        .from('cart_items')
        .update({ quantity: requestedQuantity })
        .eq('id', existing.id)
        .eq('user_id', req.user.id)
        .eq('quantity', existing.quantity)
        .select()
        .maybeSingle();

      if (updateError) {
        console.error('[Cart Update Error]:', updateError);
        return res.status(500).json({ success: false, error: 'Could not update cart item' });
      }
      if (!updated) {
        return res.status(409).json({ success: false, error: 'Cart item changed; try again' });
      }

      return res.status(200).json({ success: true, item: updated });
    }

    const { data: inserted, error: insertError } = await supabase
      .from('cart_items')
      .insert([{ user_id: req.user.id, product_id: product_id.trim(), quantity: qty }])
      .select()
      .single();

    if (insertError) {
      console.error('[Cart Insert Error]:', insertError);
      return res.status(500).json({ success: false, error: 'Could not add item to cart' });
    }

    return res.status(201).json({ success: true, item: inserted });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update cart' });
  }
};

// DELETE /api/cart/:itemId
const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId)
      .eq('user_id', req.user.id);

    if (error) {
      console.error('[Cart Delete Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to remove cart item' });
    }

    return res.status(200).json({ success: true, message: 'Item removed from cart' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to remove cart item' });
  }
};

module.exports = {
  getCart,
  addOrUpdateCartItem,
  removeCartItem,
};