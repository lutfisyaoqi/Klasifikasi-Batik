Dataset folder structure:

- ml_service/data/
  - train/
    - motif1/
      - image1.jpg
      - image2.jpg
    - motif2/
      - image1.jpg
  - val/ (optional)

Jika belum ada dataset, gunakan folder `ml_service/data/train/` dengan subfolder nama label.
Setiap subfolder berisi gambar batik untuk kategori tersebut.

Contoh:
- ml_service/data/train/kawung/
- ml_service/data/train/mengker/

Setelah menambahkan dataset, jalankan endpoint train atau `python app.py`.
