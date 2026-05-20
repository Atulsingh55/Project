import face_recognition
import numpy as np

def recognize_faces(frame_encodings, known_encodings, known_user_ids, tolerance=0.6):
    """
    Compares detected encodings in a frame against known encodings.
    Returns a list of identified user IDs or None for unknown faces.
    """
    identified_ids = []
    
    if not known_encodings:
        return [None] * len(frame_encodings)
        
    for face_encoding in frame_encodings:
        # See if the face is a match for the known face(s)
        matches = face_recognition.compare_faces(known_encodings, face_encoding, tolerance=tolerance)
        user_id = None

        # Use the known face with the smallest distance to the new face
        face_distances = face_recognition.face_distance(known_encodings, face_encoding)
        best_match_index = np.argmin(face_distances)
        
        if matches[best_match_index]:
            user_id = known_user_ids[best_match_index]
            
        identified_ids.append(user_id)
        
    return identified_ids
