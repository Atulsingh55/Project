from backend.utils.db import get_session
from models import User, Attendance
from datetime import datetime, timedelta
import random

def cleanup_and_populate():
    session = get_session()
    
    try:
        # 1. Remove dummy users
        dummy_names = ["Alice Johnson", "Bob Smith", "Charlie Brown", "Diana Prince", "Ethan Hunt"]
        print(f"Removing dummy users: {dummy_names}")
        
        # Get dummy user IDs
        dummy_users = session.query(User).filter(User.name.in_(dummy_names)).all()
        dummy_ids = [u.id for u in dummy_users]
        
        if dummy_ids:
            # Delete their attendance first (though cascade should work)
            session.query(Attendance).filter(Attendance.user_id.in_(dummy_ids)).delete(synchronize_session=False)
            # Delete users
            session.query(User).filter(User.id.in_(dummy_ids)).delete(synchronize_session=False)
            session.commit()
            print(f"Successfully removed {len(dummy_ids)} dummy users.")
        else:
            print("No dummy users found to remove.")

        # 2. Get real users
        real_users = session.query(User).all()
        print(f"Found {len(real_users)} real users: {[u.name for u in real_users]}")
        
        # 3. Add some historical attendance for real users to make the dashboard look active
        today = datetime.now().date()
        print("Adding historical attendance for real users...")
        for i in range(1, 8): # Last 7 days (excluding today for fresh feel)
            date = today - timedelta(days=i)
            for user in real_users:
                # 90% attendance rate for real users
                if random.random() < 0.9:
                    # Check if already exists
                    exists = session.query(Attendance).filter(
                        Attendance.user_id == user.id,
                        Attendance.date == date
                    ).first()
                    
                    if not exists:
                        hour = random.randint(8, 9)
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
        print("Successfully updated database with real data and history!")
        
    except Exception as e:
        session.rollback()
        print(f"Error: {e}")
    finally:
        session.close()

if __name__ == "__main__":
    cleanup_and_populate()
