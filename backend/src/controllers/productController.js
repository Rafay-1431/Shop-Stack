const { supabase } = require('../config/supabase');

const quoteFilterValue = (value) => `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=&page=1&limit=10
const getProducts = async (req, res) => {
  try {
    const {
      search = '',
      category = '',
      minPrice,
      maxPrice,
      sort = 'newest',
      page = '1',
      limit = '10',
    } = req.query;

    if (
      typeof search !== 'string' ||
      typeof category !== 'string' ||
      typeof sort !== 'string' ||
      typeof page !== 'string' ||
      typeof limit !== 'string' ||
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit)
    ) {
      return res.status(400).json({ success: false, error: 'Invalid product query parameters' });
    }

    const pageNumber = Number(page);
    const requestedLimit = Number(limit);
    if (!Number.isSafeInteger(pageNumber) || !Number.isSafeInteger(requestedLimit)) {
      return res.status(400).json({ success: false, error: 'Invalid pagination values' });
    }
    const limitNumber = Math.min(requestedLimit, 50);

    const parsePrice = (value) => {
      if (value === undefined || value === '') return undefined;
      if (typeof value !== 'string' || value.trim() === '') return NaN;
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : NaN;
    };
    const minimumPrice = parsePrice(minPrice);
    const maximumPrice = parsePrice(maxPrice);
    if (
      Number.isNaN(minimumPrice) ||
      Number.isNaN(maximumPrice) ||
      (minimumPrice !== undefined && maximumPrice !== undefined && minimumPrice > maximumPrice) ||
      search.length > 100 ||
      category.length > 100
    ) {
      return res.status(400).json({ success: false, error: 'Invalid product filters' });
    }

    const from = (pageNumber - 1) * limitNumber;
    const to = from + limitNumber - 1;

    let query = supabase
      .from('products')
      .select('*', { count: 'exact' });

    // Search in name or description (case-insensitive)
    if (search.trim()) {
      const pattern = quoteFilterValue(`%${search.trim()}%`);
      query = query.or(`name.ilike.${pattern},description.ilike.${pattern}`);
    }

    // Filter by category (ignore if 'all' or empty)
    if (category.trim() && category.toLowerCase() !== 'all') {
      query = query.eq('category', category.trim());
    }

    // Price range filters
    if (minimumPrice !== undefined) {
      query = query.gte('price', minimumPrice);
    }
    if (maximumPrice !== undefined) {
      query = query.lte('price', maximumPrice);
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query = query.order('price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('price', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    // Pagination slice
    query = query.range(from, to);

    const { data, error, count } = await query;

    if (error) {
      console.error('[Products Query Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to fetch products' });
    }

    const totalItems = count ?? 0;

    return res.status(200).json({
      success: true,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limitNumber),
        currentPage: pageNumber,
        limit: limitNumber,
      },
      products: data,
    });
  } catch (err) {
    console.error('[Products Query Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch products' });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('[Product Query Error]:', error);
      return res.status(500).json({ success: false, error: 'Failed to fetch product' });
    }
    if (!data) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    return res.status(200).json({ success: true, product: data });
  } catch (err) {
    console.error('[Product Query Error]:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch product' });
  }
};

module.exports = {
  getProducts,
  getProductById,
};