const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const supabase = require('../services/supabaseClient');
const { sendToMlService } = require('../services/mlService');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

router.post('/', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Gambar batik harus diunggah.' });
    }

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    const mlResponse = await sendToMlService(req.file.path);

    const prediction = {
      image_url: imageUrl,
      prediction_label: mlResponse.label,
      confidence_score: mlResponse.confidence,
      created_at: new Date().toISOString(),
    };

    await supabase.from('batik_predictions').insert([prediction]);
    res.json(prediction);
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticateToken, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('batik_predictions').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
