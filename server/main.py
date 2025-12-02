from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from datetime import timedelta
import json
import os
from dotenv import load_dotenv

from database import engine, get_db, Base
from models import Usuario, Rostro
from schemas import RegisterRequest, LoginRequest, UserResponse
from auth import hash_password, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from face_utils import compare_faces, euclidean_distance
from image_utils import save_base64_image
from photo_search import find_photos_with_face

load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Face Login API", version="2.0.0")

IMAGE_DIR = os.getenv("IMAGE_STORAGE_PATH", "uploads")
PHOTOS_DIR = os.getenv("PHOTOS_SEARCH_PATH", "photos_database")

app.mount("/uploads", StaticFiles(directory=IMAGE_DIR), name="uploads")
app.mount("/photos", StaticFiles(directory=PHOTOS_DIR), name="photos")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Face Login API v2.0",
        "version": "2.0.0"
    }

@app.post("/api/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(Usuario).filter(Usuario.email == request.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email ya está registrado"
        )

    hashed_password = hash_password(request.password)

    new_user = Usuario(
        nombre=request.nombre,
        email=request.email,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    try:
        image_path = save_base64_image(
            request.face_image,
            new_user.id,
            image_type="profile"
        )
    except Exception as e:
        db.delete(new_user)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al guardar la imagen: {str(e)}"
        )

    descriptor_json = json.dumps(request.face_descriptor)

    new_rostro = Rostro(
        usuario_id=new_user.id,
        descriptor=descriptor_json,
        url_imagen=image_path
    )

    db.add(new_rostro)
    db.commit()

    return new_user


@app.get("/api/list-photos")
def list_photos():
    """Lista todas las fotos en el directorio"""
    from preprocess_photos import list_photos
    return {"photos": list_photos()}

@app.post("/api/save-descriptors")
def save_descriptors(data: dict):
    """Guarda los descriptores procesados"""
    descriptors = data.get("descriptors", {})

    with open(os.path.join(PHOTOS_DIR, "descriptors.json"), 'w') as f:
        json.dump(descriptors, f)

    return {"message": f"Descriptores guardados para {len(descriptors)} fotos"}

@app.post("/api/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.email == request.email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )

    if not verify_password(request.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Contraseña incorrecta"
        )

    rostro = db.query(Rostro).filter(Rostro.usuario_id == user.id).first()
    if not rostro:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se encontró información facial del usuario"
        )

    saved_descriptor = json.loads(rostro.descriptor)
    distance = euclidean_distance(saved_descriptor, request.face_descriptor)
    is_same_person = compare_faces(saved_descriptor, request.face_descriptor, threshold=0.6)

    if not is_same_person:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Rostro no reconocido"
        )

    matching_photos = find_photos_with_face(saved_descriptor, threshold=0.6)

    photos_found = [
        {
            "filename": photo["filename"],
            "url": f"http://localhost:8000/photos/{photo['filename']}",
            "similarity": round(photo["similarity"] * 100, 2),
            "total_faces": photo["total_faces"],
            "distance": round(photo["distance"], 4)
        }
        for photo in matching_photos
    ]

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "user_id": user.id},
        expires_delta=access_token_expires
    )

    return {
        "message": "Login exitoso",
        "token": access_token,
        "user": {
            "id": user.id,
            "nombre": user.nombre,
            "email": user.email
        },
        "photos_found": photos_found,
        "total_photos": len(photos_found)
    }
