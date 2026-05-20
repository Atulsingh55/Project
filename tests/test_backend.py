import unittest
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.utils.db import Base
from models import User, Attendance
from backend.utils.security import hash_password, verify_password

# Use an in-memory database for testing
engine = create_engine('sqlite:///:memory:', connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class TestBackend(unittest.TestCase):
    def setUp(self):
        # Create tables
        Base.metadata.create_all(bind=engine)
        self.session = TestingSessionLocal()

    def tearDown(self):
        self.session.close()
        Base.metadata.drop_all(bind=engine)

    def test_user_creation(self):
        user = User(name="John Doe", department="IT", email="john@example.com")
        self.session.add(user)
        self.session.commit()
        
        db_user = self.session.query(User).filter_by(email="john@example.com").first()
        self.assertIsNotNone(db_user)
        self.assertEqual(db_user.name, "John Doe")
        self.assertEqual(db_user.department, "IT")

    def test_attendance_creation(self):
        user = User(name="Jane Doe", department="HR")
        self.session.add(user)
        self.session.commit()
        
        att = Attendance(user_id=user.id, status="Present")
        self.session.add(att)
        self.session.commit()
        
        db_att = self.session.query(Attendance).first()
        self.assertIsNotNone(db_att)
        self.assertEqual(db_att.user_id, user.id)
        self.assertEqual(db_att.status, "Present")

    def test_password_hashing(self):
        password = "mysecretpassword123"
        hashed = hash_password(password)
        
        self.assertTrue(verify_password(hashed, password))
        self.assertFalse(verify_password(hashed, "wrongpassword"))

if __name__ == '__main__':
    unittest.main()
