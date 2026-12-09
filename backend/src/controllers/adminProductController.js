const { supabase } = require('../config/supabase');

const parseStockQuantity = (value) => {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  return null;
};

const parsePrice = (value) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }
  if (typeof value === 'string' && /^\d+(?:\.\d{1,2})?$/.test(value.trim())) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

const isValidImageUrl = (value) => {
  if (value === null) return true;
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

// POST /api/admin/products
const createProduct = async (req, res) => {
  try {
    const { name, description = '', price, stock_quantity = 0, category, image_url = null } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Product name is required' });
    }
    if (typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ success: false, error: 'Category is required' });
    }

    const numericPrice = parsePrice(price);
    const numericStock = parseStockQuantity(stock_quantity);

    if (numericPrice === null) {
      return res.status(400).json({ success: false, error: 'Valid non-negative price is required' });
    }
    if (numericStock === null) {
      return res.status(400).json({ success: false, error: 'Valid non-negative stock_quantity is required' });
    }
    if (
      (description !== undefined && description !== null && typeof description !== 'string') ||
      !isValidImageUrl(image_url)
    ) {
      return res.status(400).json({ success: false, error: 'Invalid description or image_url' });
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name: name.trim(),
          description: typeof description === 'string' ? description.trim() : '',
          price: Number(numericPrice.toFixed(2)),
          stock_quantity: numericStock,
          category: category.trim(),
          image_url,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('[Product Creation Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to create product' });
    }

    return res.status(201).json({ success: true, product: data });
  } catch (err) {
    console.error('[Product Creation Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to create product' });
  }
};

// PATCH /api/admin/products/:id
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock_quantity, category, image_url } = req.body || {};

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ success: false, error: 'Product name cannot be empty' });
      }
      updates.name = name.trim();
    }
    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({ success: false, error: 'Description must be a string' });
      }
      updates.description = String(description).trim();
    }
    if (category !== undefined) {
      if (typeof category !== 'string' || !category.trim()) {
        return res.status(400).json({ success: false, error: 'Category cannot be empty' });
      }
      updates.category = category.trim();
    }
    if (price !== undefined) {
      const numericPrice = parsePrice(price);
      if (numericPrice === null) {
        return res.status(400).json({ success: false, error: 'Invalid price value' });
      }
      updates.price = Number(numericPrice.toFixed(2));
    }
    if (stock_quantity !== undefined) {
      const numericStock = parseStockQuantity(stock_quantity);
      if (numericStock === null) {
        return res.status(400).json({ success: false, error: 'Invalid stock_quantity value' });
      }
      updates.stock_quantity = numericStock;
    }
    if (image_url !== undefined) {
      if (!isValidImageUrl(image_url)) {
        return res.status(400).json({ success: false, error: 'Invalid image_url' });
      }
      updates.image_url = image_url;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, error: 'No valid fields provided to update' });
    }

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error('[Product Update Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to update product' });
    }
    if (!data) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    return res.status(200).json({ success: true, product: data });
  } catch (err) {
    console.error('[Product Update Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to update product' });
  }
};

// DELETE /api/admin/products/:id
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      console.error('[Product Delete Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to delete product' });
    }
    if (!data) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    return res.status(200).json({ success: true, message: 'Product deleted', deletedId: data.id });
  } catch (err) {
    console.error('[Product Delete Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete product' });
  }
};

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
};