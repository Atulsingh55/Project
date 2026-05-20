from backend.utils.db import get_session, init_db
from models import User, Attendance, Admin
from backend.utils.security import hash_password
from datetime import datetime, timedelta
import random

def seed_data():
    init_db()
    session = get_session()
    
    try:
        # 0. Create admin if not exists
        admin_exists = session.query(Admin).filter(Admin.email == "admin@attendx.com").first()
        if not admin_exists:
            print("Creating default admin account...")
            admin = Admin(
                name="System Administrator",
                email="admin@attendx.com",
                password_hash=hash_password("admin123")
            )
            session.add(admin)
            session.commit()

        # 1. Check if we already have users
        existing_users = session.query(User).count()
        if existing_users < 5:
            print("Creating dummy users...")
            names = [
                ("Alice Johnson", "Engineering", "alice@example.com"),
                ("Bob Smith", "Marketing", "bob@example.com"),
                ("Charlie Brown", "Design", "charlie@example.com"),
                ("Diana Prince", "HR", "diana@example.com"),
                ("Ethan Hunt", "Operations", "ethan@example.com")
            ]
            for name, dept, email in names:
                u = User(name=name, department=dept, email=email)
                session.add(u)
            session.commit()
        
        users = session.query(User).all()
        
        # 2. Add attendance for the last 7 days
        today = datetime.now().date()
        print("Creating attendance records for the last 7 days...")
        for i in range(7):
            date = today - timedelta(days=i)
            # For each user, maybe they are present
            for user in users:
                # Randomly decide if they are present (80% chance)
                if random.random() < 0.8:
                    # Check if already exists for this date
                    exists = session.query(Attendance).filter(
                        Attendance.user_id == user.id,
                        Attendance.date == date
                    ).first()
                    
                    if not exists:
                        # Random time between 8:30 and 10:30
                        hour = random.randint(8, 10)
                        minute = random.randint(0, 59)
                        time = datetime.strptime(f"{hour:02d}:{minute:02d}:00", "%H:%M:%S").time()
                        
                        att = Attendance(
                            user_id=user.id,
                            date=date,
                            time=time,
                            status="Present"
                        )
                        session.add(att)
        
        session.commit()
        print("Successfully seeded data!")
        
    except Exception as e:
        session.rollback()
        print(f"Error seeding data: {e}")
    finally:
        session.close()

if __name__ == "__main__":
    seed_data()
