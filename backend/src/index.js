require('dotenv').config();
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const predictionRoutes = require('./routes/prediction');
const adminRoutes = require('./routes/admin');
const datasetRoutes = require('./routes/dataset');
const { errorHandler } = require('./middleware/errorHandler');

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/auth', authRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/datasets', datasetRoutes);

app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Backend berjalan di http://localhost:${port}`);
});
