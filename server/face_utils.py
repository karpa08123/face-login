import numpy as np
from typing import List

def euclidean_distance(descriptor1: List[float], descriptor2: List[float]) -> float:
    """
    Calcula la distancia euclidiana entre dos descriptores faciales.
    """
    arr1 = np.array(descriptor1)
    arr2 = np.array(descriptor2)
    distance = np.linalg.norm(arr1 - arr2)
    return float(distance)

def compare_faces(descriptor1: List[float], descriptor2: List[float], threshold: float = 0.6) -> bool:
    """
    Compara dos descriptores faciales y determina si son la misma persona.

    Args:
        descriptor1: Primer descriptor (128 números)
        descriptor2: Segundo descriptor (128 números)
        threshold: Umbral de similitud (por defecto 0.6)

    Returns:
        True si son la misma persona, False si no
    """
    distance = euclidean_distance(descriptor1, descriptor2)
    return distance < threshold
