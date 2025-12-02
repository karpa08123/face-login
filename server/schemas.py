from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

class RegisterRequest(BaseModel):
    nombre: str
    email: EmailStr
    password: str
    face_descriptor: List[float]  # Array de 128 números
    face_image: str  # Base64
    face_landmarks: Optional[List[dict]] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    face_descriptor: List[float]  # Array de 128 números
    face_image: str  # Base64 - NUEVO: ahora también requerimos la imagen

class UserResponse(BaseModel):
    id: int
    nombre: str
    email: str

    class Config:
        from_attributes = True

class IntentoLoginResponse(BaseModel):
    id: int
    url_imagen: str
    exitoso: bool
    distancia_facial: Optional[str]
    fecha_intento: datetime

    class Config:
        from_attributes = True

class LoginResponse(BaseModel):
    message: str
    token: str
    user: UserResponse
    intentos_previos: List[IntentoLoginResponse]  # NUEVO: historial de intentos
