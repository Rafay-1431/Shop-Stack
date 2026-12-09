const express = require('express');
const router = express.Router();
const { supabase, supabaseAuth } = require('../config/supabase');

router.post('/signup', async (req, res) => {
    try {
        const { email, password, full_name } = req.body || {};
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            typeof full_name !== 'string' ||
            !email.trim() ||
            password.length < 6 ||
            !full_name.trim() ||
            full_name.trim().length > 120
        ) {
            return res.status(400).json({ success: false, error: 'Valid name, email, and password are required' });
        }

        const { data: authData, error: authError } = await supabaseAuth.auth.signUp({
            email: email.trim().toLowerCase(),
            password
        });

        if (authError) {
            console.error('[Signup Error]:', authError);
            return res.status(400).json({ success: false, error: 'Unable to create account with those details' });
        }

        const userId = authData?.user?.id;
        if (!userId) {
            return res.status(500).json({ success: false, error: 'Account creation could not be completed' });
        }

        const { error: profileError } = await supabase
            .from('profiles')
            .insert([{ id: userId, full_name: full_name.trim(), email: email.trim().toLowerCase(), role: 'user' }]);

        if (profileError) {
            console.error('[Profile Creation Error]:', profileError);
            const { error: cleanupError } = await supabase.auth.admin.deleteUser(userId);
            if (cleanupError) {
                console.error('[Orphaned Auth User Cleanup Error]:', cleanupError);
            }
            return res.status(500).json({ success: false, error: 'Account profile could not be created' });
        }

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: authData.user
        });
    } catch (error) {
        console.error('[Signup Error]:', error);
        return res.status(500).json({ success: false, error: 'Unable to create account' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return res.status(400).json({ success: false, error: 'Email and password are required' });
        }

        const { data, error } = await supabaseAuth.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
        });
        if (error || !data?.session) {
            if (error) console.error('[Login Error]:', error);
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }

        return res.status(200).json({
            success: true,
            message: 'Logged in successfully',
            session: data.session,
            user: data.user
        });
    } catch (err) {
        console.error('[Login Error]:', err);
        return res.status(500).json({ success: false, error: 'Unable to sign in' });
    }
});

module.exports = router;