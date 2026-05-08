import os
import shutil
import tempfile
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
from fastapi.responses import JSONResponse
from supabase import create_client
from dotenv import load_dotenv
import requests
from model import predict_image, train_model

load_dotenv()

# Setup logging agar eror terlihat di terminal
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title='Batik Sumsel ML Service')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_KEY')
SUPABASE_CLIENT = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL and SUPABASE_KEY else None
DATA_DIR = 'data'


def download_dataset_from_supabase(target_dir):
    if not SUPABASE_CLIENT:
        raise RuntimeError('Supabase client tidak terkonfigurasi.')
    os.makedirs(target_dir, exist_ok=True)
    result = SUPABASE_CLIENT.table('datasets').select('image_url,label').execute()
    
    data = result.data if hasattr(result, 'data') else result
    for item in data:
        label = item['label']
        url = item['image_url']
        label_dir = os.path.join(target_dir, label)
        os.makedirs(label_dir, exist_ok=True)
        try:
            resp = requests.get(url, timeout=30)
            if resp.status_code == 200:
                image_name = os.path.basename(url.split('?')[0]) or f'{label}.jpg'
                with open(os.path.join(label_dir, image_name), 'wb') as f:
                    f.write(resp.content)
        except Exception:
            continue


@app.post('/predict')
async def predict(image: UploadFile = File(...)):
    if image.content_type.split('/')[0] != 'image':
        raise HTTPException(status_code=400, detail='File harus berupa gambar.')

    temp_dir = tempfile.mkdtemp()
    try:
        path = os.path.join(temp_dir, image.filename)
        with open(path, 'wb') as buffer:
            buffer.write(await image.read())
        result = predict_image(path)
        return JSONResponse(result)
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)


@app.post('/train')
async def train():
    train_dir = os.path.join(DATA_DIR, 'train')
    if os.path.isdir(train_dir) and any(os.scandir(train_dir)):
        dataset_path = DATA_DIR
    else:
        os.makedirs(train_dir, exist_ok=True)
        download_dataset_from_supabase(train_dir)
        dataset_path = DATA_DIR

    # Validasi: Pastikan minimal ada 2 folder label untuk klasifikasi
    current_train_path = os.path.abspath(os.path.join(DATA_DIR, 'train'))
    if not os.path.exists(current_train_path):
        raise HTTPException(status_code=400, detail=f"Folder training tidak ditemukan di {current_train_path}")

    labels_found = [d for d in os.listdir(current_train_path) 
                   if os.path.isdir(os.path.join(current_train_path, d))]
    
    if len(labels_found) < 2:
        return JSONResponse(
            status_code=400,
            content={"message": f"Training butuh minimal 2 kategori batik. Saat ini hanya ada: {labels_found}"}
        )

    # Validasi isi gambar: Pastikan setiap folder ada isinya
    total_images = 0
    for label in labels_found:
        label_path = os.path.join(current_train_path, label)
        images = [f for f in os.listdir(label_path) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
        total_images += len(images)
        if len(images) < 5:
            return JSONResponse(
                status_code=400,
                content={"message": f"Kategori '{label}' baru ada {len(images)} gambar. Minimal butuh 5 gambar per label."}
            )

    try:
        logger.info(f"Memulai training dengan {total_images} gambar...")
        metrics, labels = train_model(dataset_path)
        return { 'message': 'Training selesai.', 'metrics': metrics, 'labels': labels }
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        logger.error(f"Training Error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=f'Gagal training: {str(exc)}')
