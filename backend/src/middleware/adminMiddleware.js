const { supabase } = require('../config/supabase');

const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) {
      console.error('[Admin Profile Lookup Error]:', error);
      return res.status(500).json({ success: false, error: 'Admin authorization failed' });
    }
    if (!profile) {
      return res.status(403).json({ success: false, error: 'User profile not found' });
    }

    if (profile.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }

    return next();
  } catch (err) {
    console.error('[Admin Middleware Error]:', err);
    return res.status(500).json({ success: false, error: 'Admin authorization failed' });
  }
};

module.exports = { requireAdmin };