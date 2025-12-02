from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)  # Hash de la contraseña

    # Relaciones
    rostros = relationship("Rostro", back_populates="usuario", cascade="all, delete-orphan")
    intentos_login = relationship("IntentoLogin", back_populates="usuario", cascade="all, delete-orphan")

class Rostro(Base):
    __tablename__ = "rostros"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    url_imagen = Column(String(500), nullable=False)  # Ahora es obligatorio
    descriptor = Column(Text, nullable=False)  # Array de 128 números en JSON
    fecha_registro = Column(DateTime(timezone=True), server_default=func.now())

    # Relación con usuario
    usuario = relationship("Usuario", back_populates="rostros")

class IntentoLogin(Base):
    __tablename__ = "intentos_login"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    url_imagen = Column(String(500), nullable=False)  # Imagen del intento
    exitoso = Column(Integer, nullable=False)  # 1 = exitoso, 0 = fallido
    distancia_facial = Column(String(20), nullable=True)  # Distancia calculada
    fecha_intento = Column(DateTime(timezone=True), server_default=func.now())

    # Relación con usuario
    usuario = relationship("Usuario", back_populates="intentos_login")
