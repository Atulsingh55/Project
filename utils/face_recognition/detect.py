import cv2
import face_recognition
import os
import numpy as np
from pathlib import Path
from backend.utils.logger import get_logger

logger = get_logger(__name__)

def detect_faces_cascade(frame, cascade_path=cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'):
    """Detect faces using OpenCV Haar Cascade."""
    face_cascade = cv2.CascadeClassifier(cascade_path)
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    # Return list of (x, y, w, h)
    return faces

def get_face_encodings(frame, face_locations=None):
    """
    Get face encodings for a given frame using face_recognition library.
    face_locations should be in (top, right, bottom, left) format.
    """
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    if face_locations is None:
        face_locations = face_recognition.face_locations(rgb_frame)
        
    encodings = face_recognition.face_encodings(rgb_frame, face_locations)
    return encodings, face_locations
