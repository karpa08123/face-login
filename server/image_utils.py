import os
import base64
from datetime import datetime
from PIL import Image
from io import BytesIO
from dotenv import load_dotenv

load_dotenv()

# Obtener ruta de almacenamiento desde variable de entorno
UPLOAD_DIR = os.getenv("IMAGE_STORAGE_PATH", "uploads")
PROFILE_DIR = os.path.join(UPLOAD_DIR, "profiles")
LOGIN_ATTEMPTS_DIR = os.path.join(UPLOAD_DIR, "login_attempts")

# Crear directorios si no existen
os.makedirs(PROFILE_DIR, exist_ok=True)
os.makedirs(LOGIN_ATTEMPTS_DIR, exist_ok=True)

def save_base64_image(base64_string: str, user_id: int, image_type: str = "profile") -> str:
    """
    Guarda una imagen en base64 como archivo.

    Args:
        base64_string: String en formato "data:image/jpeg;base64,/9j/4AAQ..."
        user_id: ID del usuario
        image_type: "profile" o "login_attempt"

    Returns:
        Ruta relativa del archivo guardado
    """
    try:
        if "," in base64_string:
            base64_data = base64_string.split(",")[1]
        else:
            base64_data = base64_string

        image_data = base64.b64decode(base64_data)
        image = Image.open(BytesIO(image_data))

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        filename = f"user_{user_id}_{timestamp}.jpg"

        if image_type == "profile":
            directory = PROFILE_DIR
        else:
            directory = LOGIN_ATTEMPTS_DIR

        filepath = os.path.join(directory, filename)

        if image.mode in ("RGBA", "LA", "P"):
            image = image.convert("RGB")

        image.save(filepath, "JPEG", quality=85)
        relative_path = os.path.join(image_type + "s", filename)

        return relative_path

    except Exception as e:
        raise Exception(f"Error al guardar imagen: {str(e)}")

def delete_image(image_path: str) -> bool:
    """
    Elimina una imagen del sistema de archivos.

    Args:
        image_path: Ruta relativa de la imagen

    Returns:
        True si se eliminó correctamente, False si no
    """
    try:
        full_path = os.path.join(UPLOAD_DIR, image_path)

        if os.path.exists(full_path):
            os.remove(full_path)
            return True
        else:
            return False

    except Exception as e:
        return False
