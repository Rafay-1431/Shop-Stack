const { supabaseAuth } = require('../config/supabase');

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, error: 'Authorization token required' });
    }

    const { data, error } = await supabaseAuth.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }

    req.user = data.user;
    return next();
  } catch (err) {
    console.error('[Authentication Middleware Error]:', err);
    return res.status(500).json({ success: false, error: 'Authentication check failed' });
  }
};

module.exports = { requireAuth };