from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Date, Time
from sqlalchemy.orm import relationship
from backend.utils.db import Base
from backend.utils.time_utils import get_ist_now, get_ist_date, get_ist_time

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    department = Column(String(100), nullable=True)
    email = Column(String(100), unique=True, index=True, nullable=True)
    face_encoding_path = Column(String(255), nullable=True) # Path to the stored .npy encoding file
    profile_pic_path = Column(String(255), nullable=True) # Path to the stored face image
    created_at = Column(DateTime, default=get_ist_now)

    # Relationship to attendance records
    attendances = relationship("Attendance", back_populates="user", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<User(name='{self.name}', department='{self.department}')>"

class Admin(Base):
    __tablename__ = 'admins'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=get_ist_now)

    def __repr__(self):
        return f"<Admin(email='{self.email}')>"

class Attendance(Base):
    __tablename__ = 'attendance'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    date = Column(Date, default=get_ist_date)
    time = Column(Time, default=get_ist_time)
    status = Column(String(20), default="Present")
    
    # Relationship to user
    user = relationship("User", back_populates="attendances")

    def __repr__(self):
        return f"<Attendance(user_id={self.user_id}, date={self.date}, status='{self.status}')>"
