// routes/auth.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Contoh endpoint login sederhana
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  // Validasi sederhana (ganti dengan validasi database asli)
  if (email === 'admin@example.com' && password === 'admin123') {
    const token = jwt.sign({ id: 1, role: 'admin' }, process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' });
    return res.json({ message: 'Login berhasil', token, user: { email: 'admin@example.com', role: 'admin' } });
  } else {
    return res.status(401).json({ message: 'Email atau password salah.' });
  }
});

module.exports = router;