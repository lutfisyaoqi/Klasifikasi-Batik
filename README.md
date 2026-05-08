# Batik Sumatera Selatan Classification

Proyek ini adalah aplikasi fullstack untuk klasifikasi batik Sumatera Selatan dengan React, Node.js, Supabase, dan TensorFlow.

## Struktur Proyek

- `frontend/` - aplikasi React + Tailwind untuk user dan admin
- `backend/` - Express API yang menghubungkan frontend, ML service, dan Supabase
- `ml_service/` - FastAPI service untuk inference dan training model CNN
- `sql/schema.sql` - SQL schema Supabase siap copy-paste

## Instalasi

1. Backend
   - Buka terminal di `backend`
   - `npm install`
   - Salin `.env.example` ke `.env`

2. Frontend
   - Buka terminal di `frontend`
   - `npm install`

3. ML Service
   - Buka terminal di `ml_service`
   - `python -m venv venv`
   - `venv\Scripts\activate`
   - `pip install -r requirements.txt`

## Menjalankan Aplikasi

1. Jalankan ML service:
   - `uvicorn app:app --reload --host 0.0.0.0 --port 8000`

2. Jalankan backend:
   - `npm run dev` di folder `backend`

3. Jalankan frontend:
   - `npm run dev` di folder `frontend`

## Cara Training Model

- Tempatkan dataset di `ml_service/data/train/<label>/*.jpg`
- Kemudian panggil endpoint `POST http://localhost:8000/train`
- Atau dari admin frontend tekan tombol `Train Model`

## Endpoint Contoh

- `POST /api/predictions` - upload gambar untuk klasifikasi
- `POST /api/auth/login` - login admin
- `GET /api/predictions/history` - lihat riwayat klasifikasi
- `POST /api/datasets/upload` - upload dataset baru
- `POST /api/admin/train` - memicu training ulang

## Supabase

Gunakan konfigurasi:
- URL: `https://blgwejqrnqerhlkdijry.supabase.co`
- PUBLIC KEY: `sb_publishable_EQzrsmlh9UT5TpwG-4GGVg_QW9rjaQM`

## Catatan

- Untuk demo, `AdminLogin` default menggunakan `admin@example.com` / `admin123`.
- Pastikan `ML_SERVICE_URL` pada backend mengarah ke `http://localhost:8000/predict`.
