const { supabase } = require('../config/supabase');

// Basic email format validation
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// POST /api/contact
const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, subject = '', message } = req.body || {};

    if (typeof name !== 'string' || !name.trim() || name.trim().length > 120) {
      return res.status(400).json({ success: false, error: 'Name is required' });
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim()) || email.length > 254) {
      return res.status(400).json({ success: false, error: 'Valid email address is required' });
    }
    if (typeof subject !== 'string' || subject.length > 200) {
      return res.status(400).json({ success: false, error: 'Subject must be 200 characters or fewer' });
    }
    if (typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        error: 'Message must be between 10 and 5000 characters',
      });
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .insert([
        {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          subject: subject.trim(),
          message: message.trim(),
        },
      ])
      .select('id, created_at')
      .single();

    if (error) {
      console.error('[Contact Submission Error]:', error);
      return res.status(500).json({ success: false, error: 'Could not submit contact message' });
    }

    return res.status(201).json({
      success: true,
      message: 'Your message has been received. We will get back to you soon!',
      ticketId: data.id,
    });
  } catch (err) {
    console.error('[Contact Submission Error]:', err);
    return next(err);
  }
};

module.exports = { submitContactForm };