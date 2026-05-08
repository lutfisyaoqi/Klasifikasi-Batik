const express = require('express');
const axios = require('axios');
const supabase = require('../services/supabaseClient');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeAdmin } = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/dashboard', authenticateToken, authorizeAdmin, async (req, res, next) => {
  try {
    const [{ count: totalPredictions }, { count: totalDatasets }] = await Promise.all([
      supabase.from('batik_predictions').select('id', { count: 'exact' }),
      supabase.from('datasets').select('id', { count: 'exact' }),
    ]);

    const latestPredictions = await supabase.from('batik_predictions').select('*').order('created_at', { ascending: false }).limit(5);
    res.json({ totalPredictions: totalPredictions || 0, totalDatasets: totalDatasets || 0, latestPredictions: latestPredictions.data || [] });
  } catch (error) {
    next(error);
  }
});

router.post('/train', authenticateToken, authorizeAdmin, async (req, res, next) => {
  try {
    const trainUrl = process.env.ML_SERVICE_URL
      ? process.env.ML_SERVICE_URL.replace('/predict', '/train')
      : 'http://localhost:8000/train';

    const response = await axios.post(trainUrl, {}, { timeout: 120000 });
    const metrics = response.data.metrics;
    if (metrics) {
      await supabase.from('model_metrics').insert([{ accuracy: metrics.accuracy, loss: metrics.loss, created_at: new Date().toISOString() }]);
    }
    res.json({ message: response.data.message || 'Training selesai.', metrics });
  } catch (error) {
    next(error);
  }
});

router.get('/performance', authenticateToken, authorizeAdmin, async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('model_metrics').select('*').order('created_at', { ascending: false }).limit(1);
    if (error) throw error;
    res.json(data?.[0] || { accuracy: 0, loss: 0, updated_at: null });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
