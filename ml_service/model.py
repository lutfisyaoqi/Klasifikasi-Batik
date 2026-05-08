import os
import json
import numpy as np
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.optimizers import Adam

IMAGE_SIZE = (180, 180)
BATCH_SIZE = 16

LABELS_FILE = 'labels.json'
MODEL_PATH = 'model.h5'


def create_model(num_classes):
    model = models.Sequential([
        layers.Input(shape=(*IMAGE_SIZE, 3)),
        layers.Rescaling(1.0 / 255),
        layers.Conv2D(32, 3, activation='relu'),
        layers.MaxPooling2D(),
        layers.Conv2D(64, 3, activation='relu'),
        layers.MaxPooling2D(),
        layers.Conv2D(128, 3, activation='relu'),
        layers.MaxPooling2D(),
        layers.Flatten(),
        layers.Dropout(0.4),
        layers.Dense(128, activation='relu'),
        layers.Dense(num_classes, activation='softmax'),
    ])
    model.compile(optimizer=Adam(learning_rate=0.0005), loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    return model


def load_labels():
    if os.path.exists(LABELS_FILE):
        return json.loads(open(LABELS_FILE).read())
    return []


def save_labels(labels):
    with open(LABELS_FILE, 'w', encoding='utf-8') as f:
        json.dump(labels, f)


def build_generators(dataset_path):
    train_dir = os.path.join(dataset_path, 'train')
    val_dir = os.path.join(dataset_path, 'val')

    if not os.path.isdir(train_dir):
        raise FileNotFoundError('Folder dataset/train tidak ditemukan.')

    train_datagen = ImageDataGenerator(rescale=1.0 / 255, validation_split=0.2)
    train_gen = train_datagen.flow_from_directory(
        train_dir,
        target_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='sparse',
        subset='training',
        shuffle=True,
    )
    val_gen = train_datagen.flow_from_directory(
        train_dir,
        target_size=IMAGE_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='sparse',
        subset='validation',
        shuffle=False,
    )
    labels = list(train_gen.class_indices.keys())
    save_labels(labels)
    return train_gen, val_gen, labels


def train_model(dataset_path='data'):
    train_gen, val_gen, labels = build_generators(dataset_path)
    model = create_model(len(labels))
    history = model.fit(train_gen, validation_data=val_gen, epochs=8)
    model.save(MODEL_PATH)
    metrics = {
        'accuracy': float(history.history['val_accuracy'][-1] if 'val_accuracy' in history.history else history.history['accuracy'][-1]),
        'loss': float(history.history['val_loss'][-1] if 'val_loss' in history.history else history.history['loss'][-1]),
    }
    with open('metrics.json', 'w', encoding='utf-8') as f:
        json.dump(metrics, f)
    return metrics, labels


def predict_image(image_path):
    from tensorflow.keras.preprocessing import image
    from tensorflow.keras.models import load_model

    labels = load_labels()
    if not os.path.exists(MODEL_PATH) or not labels:
        raise FileNotFoundError('Model atau label belum tersedia. Jalankan training terlebih dahulu.')

    model = load_model(MODEL_PATH)
    img = image.load_img(image_path, target_size=IMAGE_SIZE)
    img_array = image.img_to_array(img) / 255.0
    img_batch = np.expand_dims(img_array, axis=0)
    prediction = model.predict(img_batch)
    score = float(np.max(prediction))
    label = labels[int(np.argmax(prediction))]
    return {'label': label, 'confidence': score}
