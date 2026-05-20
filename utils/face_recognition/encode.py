import os
import numpy as np
from pathlib import Path
from backend.utils.logger import get_logger

logger = get_logger(__name__)

BASE_DIR = Path(__file__).resolve().parent.parent.parent
MODELS_DIR = BASE_DIR / "models" / "encodings"

def save_encoding(user_id: int, encodings: list):
    """
    Saves a list of face encodings for a user to an .npy file.
    Averages the encodings to store a single robust vector if multiple are provided.
    """
    if not encodings:
        logger.warning(f"No encodings provided to save for user {user_id}")
        return None

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    
    # Average the encodings if multiple were captured
    avg_encoding = np.mean(encodings, axis=0)
    
    file_path = MODELS_DIR / f"{user_id}_encoding.npy"
    np.save(file_path, avg_encoding)
    logger.info(f"Saved face encoding for user {user_id} to {file_path}")
    
    return str(file_path)

def load_encoding(user_id: int):
    """Loads a stored face encoding for a user."""
    file_path = MODELS_DIR / f"{user_id}_encoding.npy"
    if file_path.exists():
        return np.load(file_path)
    logger.warning(f"Encoding file not found for user {user_id} at {file_path}")
    return None

def load_all_encodings(users_list):
    """
    Loads encodings for a list of User objects.
    Returns lists of encodings and corresponding user IDs.
    """
    known_encodings = []
    known_user_ids = []
    
    for user in users_list:
        if user.face_encoding_path and os.path.exists(user.face_encoding_path):
            encoding = np.load(user.face_encoding_path)
            known_encodings.append(encoding)
            known_user_ids.append(user.id)
            
    return known_encodings, known_user_ids
