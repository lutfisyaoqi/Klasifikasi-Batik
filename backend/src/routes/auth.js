const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../services/supabaseClient');
const router = express.Router();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '12h',
  });
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password diperlukan.' });
    }

    let user = null;
    let fetchError = null;
    try {
      const result = await supabase.from('users').select('*').eq('email', email).maybeSingle();
      user = result.data;
      fetchError = result.error;
    } catch (err) {
      fetchError = err;
    }

    if (fetchError) {
      console.warn('Supabase users lookup gagal:', fetchError.message || fetchError);
    }

    if (!user) {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        user = { id: 0, email, role: 'admin' };
      } else {
        return res.status(401).json({ message: 'Email atau password salah.' });
      }
    }

    let passwordMatch = false;
    if (user.password) {
      passwordMatch = await bcrypt.compare(password, user.password);
    } else if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      passwordMatch = true;
    }

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const token = signToken(user);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role || 'admin' } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
