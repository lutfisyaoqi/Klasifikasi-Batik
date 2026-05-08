const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { existsSync } = require('fs');
const { v4: uuidv4 } = require('uuid');
const supabase = require('../services/supabaseClient');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

const LOCAL_DATASETS_PATH = path.join(__dirname, '..', '..', 'backend_datasets.json');
const ML_SERVICE_TRAIN_DIR = path.join(__dirname, '..', '..', '..', 'ml_service', 'data', 'train');
const BACKEND_UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

async function loadLocalDatasets() {
  if (!existsSync(LOCAL_DATASETS_PATH)) {
    return [];
  }
  const content = await fs.readFile(LOCAL_DATASETS_PATH, 'utf-8');
  return JSON.parse(content || '[]');
}

async function saveLocalDatasets(datasets) {
  await fs.writeFile(LOCAL_DATASETS_PATH, JSON.stringify(datasets, null, 2), 'utf-8');
}

async function ensureTrainPath(label) {
  const labelDir = path.join(ML_SERVICE_TRAIN_DIR, label);
  await fs.mkdir(labelDir, { recursive: true });
  return labelDir;
}

const hasSupabaseAdmin = !!process.env.SUPABASE_SERVICE_ROLE_KEY;

router.post('/upload', authenticateToken, upload.array('images', 50), async (req, res, next) => {
  try {
    const { label } = req.body;
    if (!req.files || req.files.length === 0 || !label) {
      return res.status(400).json({ message: 'Label dan minimal satu gambar diperlukan.' });
    }

    const localDatasets = await loadLocalDatasets();
    const labelDir = await ensureTrainPath(label);
    const newRecords = [];
    const supabaseInserts = [];

    for (const file of req.files) {
      const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
      const record = {
        id: uuidv4(),
        image_url: imageUrl,
        label,
        created_at: new Date().toISOString(),
      };

      const trainImagePath = path.join(labelDir, path.basename(file.filename));
      await fs.copyFile(file.path, trainImagePath);
      
      newRecords.push(record);
      supabaseInserts.push({ image_url: imageUrl, label, created_at: record.created_at });
    }

    await saveLocalDatasets([...newRecords, ...localDatasets]);

    if (hasSupabaseAdmin) {
      const { error } = await supabase.from('datasets').insert(supabaseInserts);
      if (error) console.warn('Supabase batch insert gagal:', error.message);
    }

    res.json(newRecords[0]);
  } catch (error) {
    next(error);
  }
});

router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const localDatasets = await loadLocalDatasets();
    if (localDatasets.length > 0) {
      return res.json(localDatasets);
    }

    if (hasSupabaseAdmin) {
      const { data, error } = await supabase.from('datasets').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return res.json(data);
    }

    return res.json([]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    let localDatasets = await loadLocalDatasets();

    const datasetToDelete = localDatasets.find(item => item.id === id);

    if (!datasetToDelete) {
      return res.status(404).json({ message: 'Dataset tidak ditemukan.' });
    }

    // Hapus file gambar dari folder uploads backend
    const filename = path.basename(datasetToDelete.image_url);
    const backendImagePath = path.join(BACKEND_UPLOADS_DIR, filename);
    if (existsSync(backendImagePath)) {
      await fs.unlink(backendImagePath);
    }

    // Hapus file gambar dari folder training ML service
    const mlServiceImagePath = path.join(ML_SERVICE_TRAIN_DIR, datasetToDelete.label, filename);
    if (existsSync(mlServiceImagePath)) {
      await fs.unlink(mlServiceImagePath);
    }

    // Hapus dari local JSON
    localDatasets = localDatasets.filter(item => item.id !== id);
    await saveLocalDatasets(localDatasets);

    // Hapus dari Supabase jika terhubung
    if (hasSupabaseAdmin) {
      await supabase.from('datasets').delete().eq('id', id);
    }

    res.json({ message: 'Dataset berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
