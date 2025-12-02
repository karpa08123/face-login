import os
import json
import numpy as np
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv()

PHOTOS_DIR = os.getenv("PHOTOS_SEARCH_PATH", "photos_database")
DESCRIPTORS_FILE = os.path.join(PHOTOS_DIR, "descriptors.json")

def load_descriptors():
    """Carga los descriptores pre-calculados"""
    if os.path.exists(DESCRIPTORS_FILE):
        with open(DESCRIPTORS_FILE, 'r') as f:
            return json.load(f)
    return {}

def euclidean_distance(desc1, desc2):
    return np.linalg.norm(np.array(desc1) - np.array(desc2))

def find_photos_with_face(user_descriptor: List[float], threshold: float = 0.6) -> List[Dict]:
    """
    Busca fotos donde aparezca el usuario comparando con descriptores pre-calculados.
    """
    matches = []
    user_descriptor_array = np.array(user_descriptor)

    # Cargar descriptores pre-calculados
    all_descriptors = load_descriptors()

    if not all_descriptors:
        print("No hay descriptores pre-calculados. Ejecuta el procesamiento primero.")
        return []

    for filename, photo_data in all_descriptors.items():
        # photo_data puede tener múltiples caras
        faces = photo_data.get("faces", [])

        for i, face in enumerate(faces):
            descriptor = face.get("descriptor", [])

            if not descriptor:
                continue

            distance = euclidean_distance(user_descriptor_array, descriptor)

            if distance < threshold:
                matches.append({
                    "filename": filename,
                    "filepath": os.path.join(PHOTOS_DIR, filename),
                    "distance": float(distance),
                    "similarity": float(1 - distance),
                    "face_index": i,
                    "total_faces": len(faces),
                    "face_location": face.get("location", {})
                })
                break  # Solo contar la foto una vez

    matches.sort(key=lambda x: x['similarity'], reverse=True)
    return matches
