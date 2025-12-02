import os
import json
from dotenv import load_dotenv

load_dotenv()

PHOTOS_DIR = os.getenv("PHOTOS_SEARCH_PATH", "photos_database")
DESCRIPTORS_FILE = os.path.join(PHOTOS_DIR, "descriptors.json")

def list_photos():
    """Lista todas las fotos que necesitan ser procesadas"""
    supported_formats = ('.jpg', '.jpeg', '.png', '.bmp')
    photos = []

    for filename in os.listdir(PHOTOS_DIR):
        if filename.lower().endswith(supported_formats):
            photos.append({
                "filename": filename,
                "filepath": os.path.join(PHOTOS_DIR, filename),
                "processed": False
            })

    return photos

def save_descriptors(descriptors):
    """Guarda los descriptores en un archivo JSON"""
    with open(DESCRIPTORS_FILE, 'w') as f:
        json.dump(descriptors, f)

def load_descriptors():
    """Carga los descriptores desde el archivo JSON"""
    if os.path.exists(DESCRIPTORS_FILE):
        with open(DESCRIPTORS_FILE, 'r') as f:
            return json.load(f)
    return {}

if __name__ == "__main__":
    photos = list_photos()
    print(f"Encontradas {len(photos)} fotos en {PHOTOS_DIR}")
    for photo in photos:
        print(f"  - {photo['filename']}")

    print("\nNecesitas procesar estas fotos con face-api.js")
    print("Usa la herramienta web en http://localhost:3000/process-photos")
