from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models import TriageLevel


# Patient Schemas
class PatientBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    age: int = Field(..., ge=0, le=150)
    gender: Optional[str] = Field(None, max_length=10)
    complaint: str = Field(..., min_length=1)
    heart_rate: Optional[float] = Field(None, ge=0, le=300)
    blood_pressure_systolic: Optional[int] = Field(None, ge=0, le=300)
    blood_pressure_diastolic: Optional[int] = Field(None, ge=0, le=200)
    temperature: Optional[float] = Field(None, ge=30, le=45)
    oxygen_saturation: Optional[float] = Field(None, ge=0, le=100)
    weight: Optional[float] = Field(None, ge=0, le=500)
    height: Optional[float] = Field(None, ge=0, le=300)


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    age: Optional[int] = Field(None, ge=0, le=150)
    gender: Optional[str] = Field(None, max_length=10)
    complaint: Optional[str] = Field(None, min_length=1)
    heart_rate: Optional[float] = Field(None, ge=0, le=300)
    blood_pressure_systolic: Optional[int] = Field(None, ge=0, le=300)
    blood_pressure_diastolic: Optional[int] = Field(None, ge=0, le=200)
    temperature: Optional[float] = Field(None, ge=30, le=45)
    oxygen_saturation: Optional[float] = Field(None, ge=0, le=100)
    weight: Optional[float] = Field(None, ge=0, le=500)
    height: Optional[float] = Field(None, ge=0, le=300)


class Patient(PatientBase):
    id: int
    ticket_number: Optional[int] = None
    arrival_time: datetime
    
    class Config:
        from_attributes = True


# Triage Schemas
class TriageBase(BaseModel):
    triage_level: TriageLevel
    assessment_notes: Optional[str] = None
    ai_recommendations: Optional[str] = None


class TriageCreate(TriageBase):
    staff_id: Optional[int] = None


class TriageUpdate(BaseModel):
    triage_level: Optional[TriageLevel] = None
    assessment_notes: Optional[str] = None
    ai_recommendations: Optional[str] = None


class TriageRecord(TriageBase):
    id: int
    patient_id: int
    staff_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# Patient with Triage Info
class PatientWithTriage(Patient):
    triage_records: List[TriageRecord] = []
    current_triage_level: Optional[TriageLevel] = None
    wait_time_minutes: Optional[int] = None


# Analytics Schemas
class AnalyticsSummary(BaseModel):
    total_patients: int
    critical_patients: int
    urgent_patients: int
    standard_patients: int
    non_urgent_patients: int
    average_wait_time: float
    critical_wait_time: float
    urgent_wait_time: float
    standard_wait_time: float
    non_urgent_wait_time: float


class HourlyArrival(BaseModel):
    hour: int
    count: int


class TriageDistribution(BaseModel):
    level: str
    count: int
    percentage: float


class PerformanceMetrics(BaseModel):
    wait_time_by_category: dict
    staff_utilization: float
    bed_occupancy: float


class AIInsights(BaseModel):
    predicted_peak_time: str
    staffing_recommendations: List[str]
    bed_demand_prediction: int
    smart_recommendations: List[str]

# Vitals Schema
class Vitals(BaseModel):
    heart_rate: Optional[float] = None
    blood_pressure_systolic: Optional[int] = None
    blood_pressure_diastolic: Optional[int] = None
    temperature: Optional[float] = None
    oxygen_saturation: Optional[float] = None

# AI Triage Request
class AITriageRequest(BaseModel):
    patient_id: int
    vitals: Vitals
    complaint: str


class AITriageResponse(BaseModel):
    triage_level: TriageLevel
    confidence: float
    recommendations: List[str]
    risk_factors: List[str]
    next_steps: List[str]


# Triage Validation Request
class TriageValidationRequest(BaseModel):
    patient_id: int
    staff_triage_level: str


# Search and Filter
class PatientSearch(BaseModel):
    name: Optional[str] = None
    complaint: Optional[str] = None
    triage_level: Optional[TriageLevel] = None
    min_age: Optional[int] = None
    max_age: Optional[int] = None


# Staff Schemas
class StaffBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    role: str = Field(..., pattern="^(doctor|nurse|admin)$")
    email: str = Field(..., pattern=r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
    is_active: bool = True


class StaffCreate(StaffBase):
    pass


class StaffUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    role: Optional[str] = Field(None, pattern="^(doctor|nurse|admin)$")
    email: Optional[str] = Field(None, pattern=r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
    is_active: Optional[bool] = None


class Staff(StaffBase):
    id: int
    
    class Config:
        from_attributes = True


class StaffPerformance(BaseModel):
    staff_id: int
    staff_name: str
    role: str
    patients_handled: int
    average_response_time: float
    triage_accuracy: float
    critical_cases_handled: int
    last_active: datetime


class StaffSchedule(BaseModel):
    staff_id: int
    staff_name: str
    role: str
    shift_start: datetime
    shift_end: datetime
    current_status: str  # "on_duty", "off_duty", "break", "emergency_call"
    assigned_patients: int


class StaffPortalStats(BaseModel):
    total_staff: int
    active_staff: int
    doctors_on_duty: int
    nurses_on_duty: int
    staff_utilization: float
    average_response_time: float
    critical_case_handling: int
    staff_performance: List[StaffPerformance]

# Communication Hub Schemas
class MessageBase(BaseModel):
    content: str = Field(..., min_length=1, max_length=1000)
    message_type: str = Field(..., pattern="^(text|file|image|case_update)$")
    case_id: Optional[int] = None
    staff_id: int

class MessageCreate(MessageBase):
    pass

class Message(MessageBase):
    id: int
    timestamp: datetime
    sender_name: str
    sender_role: str

    class Config:
        from_attributes = True

class ChatRoom(BaseModel):
    id: int
    name: str
    room_type: str  # "general", "case_specific", "department"
    participants: List[int]
    last_message: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class FileUpload(BaseModel):
    filename: str
    file_type: str
    file_size: int
    uploaded_by: int
    case_id: Optional[int] = None
    content_hash: str

# Patient Chatbot Schemas
class PatientHealthData(BaseModel):
    patient_id: int
    age: int
    blood_pressure: Optional[str] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    medical_history: List[str] = []
    current_medications: List[str] = []
    allergies: List[str] = []

class ChatMessage(BaseModel):
    patient_id: int
    message: str
    timestamp: datetime
    is_bot: bool = False

class HealthInsight(BaseModel):
    insight_type: str  # "general", "warning", "recommendation"
    message: str
    confidence: float
    source_data: str

class HealthAnalysis(BaseModel):
  health_score: int
  ai_insight: str
  recommendations: List[str]
  risk_factors: List[str]
  next_steps: List[str]

# Batch Triage Schemas
class BatchTriageRequest(BaseModel):
  patient_ids: List[int] = Field(..., min_items=1, description="List of patient IDs to analyze")

class BatchTriageResult(BaseModel):
  patient_id: int
  status: str  # "success" or "error"
  triage_level: Optional[str] = None
  confidence: Optional[float] = None
  message: Optional[str] = None

class BatchTriageResponse(BaseModel):
  total_patients: int
  successful: int
  failed: int
  results: List[BatchTriageResult]
