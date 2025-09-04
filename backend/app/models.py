from sqlalchemy import Column, Integer, String, DateTime, Float, Text, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum


class TriageLevel(str, enum.Enum):
    CRITICAL = "Critical"
    URGENT = "Urgent"
    STANDARD = "Standard"
    NON_URGENT = "Non-Urgent"


class Patient(Base):
    __tablename__ = "patients"
    
    id = Column(Integer, primary_key=True, index=True)
    ticket_number = Column(Integer, unique=True, index=True)  # Hospital ticket number
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(10))
    complaint = Column(Text, nullable=False)
    arrival_time = Column(DateTime(timezone=True), server_default=func.now())
    
    # Vitals
    heart_rate = Column(Float)
    blood_pressure_systolic = Column(Integer)
    blood_pressure_diastolic = Column(Integer)
    temperature = Column(Float)
    oxygen_saturation = Column(Float)
    weight = Column(Float)
    height = Column(Float)
    
    # Relationships
    triage_records = relationship("TriageRecord", back_populates="patient")
    
    def __repr__(self):
        return f"<Patient(id={self.id}, name='{self.name}', age={self.age})>"


class Staff(Base):
    __tablename__ = "staff"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    role = Column(String(50), nullable=False)  # doctor, nurse, admin
    email = Column(String(100), unique=True, index=True)
    is_active = Column(Integer, default=1)  # 1 for active, 0 for inactive
    
    def __repr__(self):
        return f"<Staff(id={self.id}, name='{self.name}', role='{self.role}')>"


class TriageRecord(Base):
    __tablename__ = "triage_records"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    staff_id = Column(Integer, ForeignKey("staff.id"))
    triage_level = Column(Enum(TriageLevel), nullable=False)
    assessment_notes = Column(Text)
    ai_recommendations = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    patient = relationship("Patient", back_populates="triage_records")
    staff = relationship("Staff")
    
    def __repr__(self):
        return f"<TriageRecord(id={self.id}, patient_id={self.patient_id}, level='{self.triage_level}')>"


class ChatRoom(Base):
    __tablename__ = "chat_rooms"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    room_type = Column(String(50), nullable=False)  # general, case_specific, department
    participants = Column(JSON, default=list)  # List of staff IDs
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_message = Column(Text, nullable=True)
    
    # Relationships
    messages = relationship("Message", back_populates="chat_room")
    
    def __repr__(self):
        return f"<ChatRoom(id={self.id}, name='{self.name}', type='{self.room_type}')>"


class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    message_type = Column(String(50), nullable=False)  # text, file, image, case_update
    case_id = Column(Integer, nullable=True)
    staff_id = Column(Integer, ForeignKey("staff.id"), nullable=False)
    chat_room_id = Column(Integer, ForeignKey("chat_rooms.id"), nullable=False)
    sender_name = Column(String(100), nullable=False)
    sender_role = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    staff = relationship("Staff")
    chat_room = relationship("ChatRoom", back_populates="messages")
    
    def __repr__(self):
        return f"<Message(id={self.id}, content='{self.content[:50]}...', staff_id={self.staff_id})>"


class FileUpload(Base):
    __tablename__ = "file_uploads"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)
    case_id = Column(Integer, nullable=True)
    staff_id = Column(Integer, ForeignKey("staff.id"), nullable=False)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    staff = relationship("Staff")
    
    def __repr__(self):
        return f"<FileUpload(id={self.id}, filename='{self.filename}', staff_id={self.staff_id})>"
