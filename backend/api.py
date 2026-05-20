from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit
from backend.utils.db import get_session, init_db
from models import User, Attendance
from backend.utils.time_utils import get_ist_date, get_ist_now
from backend.utils.logger import get_logger
import os
import cv2
import numpy as np
import base64
from flask import send_from_directory
from utils.face_recognition.detect import get_face_encodings
from utils.face_recognition.encode import load_all_encodings, save_encoding
from utils.face_recognition.recognize import recognize_faces
from pathlib import Path
from models import User, Attendance, Admin
from backend.utils.security import verify_password

logger = get_logger(__name__)

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Ensure DB is initialized
init_db()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'success': False, 'error': 'Email and password required'}), 400
        
    session = get_session()
    try:
        admin = session.query(Admin).filter(Admin.email == email).first()
        if admin and verify_password(admin.password_hash, password):
            return jsonify({
                'success': True, 
                'user': {
                    'id': admin.id,
                    'name': admin.name,
                    'email': admin.email
                }
            })
        return jsonify({'success': False, 'error': 'Invalid credentials'}), 401
    finally:
        session.close()

# Load known encodings at startup
known_encodings = []
known_user_ids = []

def reload_encodings():
    global known_encodings, known_user_ids
    session = get_session()
    try:
        users = session.query(User).all()
        known_encodings, known_user_ids = load_all_encodings(users)
        logger.info(f"Loaded encodings for {len(known_encodings)} users.")
    finally:
        session.close()

reload_encodings()

@app.route('/api/reload', methods=['POST'])
def trigger_reload():
    reload_encodings()
    return jsonify({'success': True})

@app.route('/api/users', methods=['GET'])
def get_users():
    session = get_session()
    try:
        users = session.query(User).all()
        return jsonify([{
            'id': u.id,
            'name': u.name,
            'department': u.department,
            'email': u.email,
            'profile_pic': f"/api/profiles/{os.path.basename(u.profile_pic_path)}" if u.profile_pic_path else None,
            'created_at': u.created_at.isoformat() if u.created_at else None
        } for u in users])
    finally:
        session.close()

@app.route('/api/attendance', methods=['GET'])
def get_attendance():
    session = get_session()
    try:
        records = session.query(Attendance).order_by(Attendance.date.desc(), Attendance.time.desc()).all()
        return jsonify([{
            'id': r.id,
            'user_id': r.user_id,
            'user_name': r.user.name if r.user else "Unknown",
            'profile_pic': f"/api/profiles/{os.path.basename(r.user.profile_pic_path)}" if r.user and r.user.profile_pic_path else None,
            'date': r.date.isoformat() if r.date else None,
            'time': r.time.isoformat() if r.time else None,
            'status': r.status
        } for r in records])
    finally:
        session.close()

@app.route('/api/stats', methods=['GET'])
def get_stats():
    session = get_session()
    try:
        total_users = session.query(User).count()
        today = get_ist_date()
        present_today = session.query(Attendance).filter(Attendance.date == today).count()
        
        return jsonify({
            'total_users': total_users,
            'present_today': present_today,
            'attendance_rate': f"{(present_today/total_users*100):.1f}%" if total_users > 0 else "0%",
            'late_arrivals': 0,
            'absent': total_users - present_today
        })
    finally:
        session.close()

@app.route('/api/chart-data', methods=['GET'])
def get_chart_data():
    session = get_session()
    try:
        from datetime import timedelta
        end_date = get_ist_date()
        start_date = end_date - timedelta(days=6)
        
        records = session.query(Attendance).filter(Attendance.date >= start_date).all()
        total_users = session.query(User).count()
        
        day_stats = {}
        for i in range(7):
            d = start_date + timedelta(days=i)
            day_name = d.strftime('%a')
            day_stats[day_name] = {'name': day_name, 'present': 0, 'absent': total_users}
            
        for r in records:
            day_name = r.date.strftime('%a')
            if day_name in day_stats:
                day_stats[day_name]['present'] += 1
                day_stats[day_name]['absent'] = max(0, total_users - day_stats[day_name]['present'])
                
        return jsonify(list(day_stats.values()))
    finally:
        session.close()

@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    session = get_session()
    try:
        session.query(Attendance).filter(Attendance.user_id == user_id).delete()
        u = session.query(User).filter(User.id == user_id).first()
        if u:
            session.delete(u)
            session.commit()
            reload_encodings() # Refresh encodings after deletion
            return jsonify({'success': True})
        return jsonify({'success': False, 'error': 'User not found'}), 404
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
    finally:
        session.close()

@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.json
    session = get_session()
    try:
        u = session.query(User).filter(User.id == user_id).first()
        if not u:
            return jsonify({'success': False, 'error': 'User not found'}), 404
            
        u.name = data.get('name', u.name)
        u.department = data.get('department', u.department)
        u.email = data.get('email', u.email)
        session.commit()
        return jsonify({'success': True})
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
    finally:
        session.close()

@app.route('/api/export', methods=['POST'])
def export_data():
    import pandas as pd
    from pathlib import Path
    session = get_session()
    try:
        records = session.query(Attendance).all()
        data = []
        for r in records:
            data.append({
                "Date": r.date,
                "Time": r.time,
                "Name": r.user.name if r.user else "Unknown",
                "Status": r.status
            })
        if data:
            df = pd.DataFrame(data)
            out_path = Path("attendance_report_web.csv")
            df.to_csv(out_path, index=False)
            return jsonify({'success': True, 'path': str(out_path.absolute())})
        return jsonify({'success': False, 'error': 'No data'})
    finally:
        session.close()

@app.route('/api/daily-status', methods=['GET'])
def get_daily_status():
    session = get_session()
    try:
        today = get_ist_date()
        users = session.query(User).all()
        # Get all attendance for today
        attendance_today = session.query(Attendance).filter(Attendance.date == today).all()
        present_ids = {a.user_id for a in attendance_today}
        
        results = []
        for u in users:
            results.append({
                'id': u.id,
                'name': u.name,
                'department': u.department,
                'profile_pic': f"/api/profiles/{os.path.basename(u.profile_pic_path)}" if u.profile_pic_path else None,
                'status': 'Present' if u.id in present_ids else 'Absent',
                'time': next((a.time.isoformat() for a in attendance_today if a.user_id == u.id), None)
            })
        return jsonify(results)
    finally:
        session.close()

@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.json
    name = data.get('name')
    department = data.get('department')
    email = data.get('email')
    images = data.get('images', []) # List of base64 JPEGs

    if not name or not images:
        return jsonify({'success': False, 'error': 'Name and images are required'}), 400

    session = get_session()
    try:
        # 1. Create DB record
        new_user = User(name=name, department=department, email=email)
        session.add(new_user)
        session.commit()
        
        encodings = []
        last_frame = None
        
        # 2. Process images to get encodings
        for img_data in images:
            header, encoded = img_data.split(",", 1)
            data_bytes = base64.b64decode(encoded)
            nparr = np.frombuffer(data_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            last_frame = frame
            
            frame_encodings, _ = get_face_encodings(frame)
            if frame_encodings:
                encodings.append(frame_encodings[0])
        
        if not encodings:
            session.delete(new_user)
            session.commit()
            return jsonify({'success': False, 'error': 'No faces detected in provided images'}), 400
            
        # 3. Save encodings
        encoding_path = save_encoding(new_user.id, encodings)
        
        # 4. Save profile picture
        profile_dir = Path("models") / "profiles"
        profile_dir.mkdir(parents=True, exist_ok=True)
        profile_path = profile_dir / f"{new_user.id}_profile.jpg"
        cv2.imwrite(str(profile_path), last_frame)
        
        # 5. Update DB
        new_user.face_encoding_path = encoding_path
        new_user.profile_pic_path = str(profile_path)
        session.commit()
        
        reload_encodings()
        return jsonify({'success': True, 'user_id': new_user.id})
    except Exception as e:
        session.rollback()
        logger.error(f"Error in web registration: {e}")
        return jsonify({'success': False, 'error': str(e)}), 500
    finally:
        session.close()

@socketio.on('video_frame')
def handle_video_frame(data):
    try:
        header, encoded = data.split(",", 1)
        data = base64.b64decode(encoded)
        nparr = np.frombuffer(data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        small_frame = cv2.resize(frame, (0, 0), fx=0.25, fy=0.25)
        frame_encodings, face_locations = get_face_encodings(small_frame)
        
        results = []
        if frame_encodings:
            # Check if we need to reload (e.g. if we have no encodings)
            if not known_encodings:
                reload_encodings()
                
            identified_ids = recognize_faces(frame_encodings, known_encodings, known_user_ids)
            
            session = get_session()
            try:
                for (top, right, bottom, left), user_id in zip(face_locations, identified_ids):
                    res = {
                        'top': int(top * 4),
                        'right': int(right * 4),
                        'bottom': int(bottom * 4),
                        'left': int(left * 4),
                        'user_id': user_id,
                        'name': "Unknown"
                    }
                    
                    if user_id is not None:
                        user = session.query(User).filter(User.id == user_id).first()
                        if user:
                            res['name'] = user.name
                            mark_attendance_internal(user_id, session)
                    results.append(res)
            finally:
                session.close()

        emit('face_results', {'faces': results})
    except Exception as e:
        logger.error(f"Error processing video frame: {e}")

def mark_attendance_internal(user_id, session):
    try:
        today = get_ist_date()
        existing = session.query(Attendance).filter(
            Attendance.user_id == user_id,
            Attendance.date == today
        ).first()
        
        if not existing:
            new_att = Attendance(user_id=user_id)
            session.add(new_att)
            session.commit()
            logger.info(f"API marked attendance for user {user_id}")
            socketio.emit('attendance_success', {'user_id': user_id, 'name': new_att.user.name})
    except Exception as e:
        logger.error(f"Error marking internal attendance: {e}")

@app.route('/api/profiles/<path:filename>')
def serve_profile_pic(filename):
    profile_dir = os.path.join(os.getcwd(), 'models', 'profiles')
    return send_from_directory(profile_dir, filename)

if __name__ == '__main__':
    socketio.run(app, debug=True, port=5000)
