from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from app.database import get_db
from app.models import Patient, TriageRecord, TriageLevel
from app.schemas import (
    PatientCreate, PatientUpdate, Patient as PatientSchema,
    PatientWithTriage, TriageCreate, TriageUpdate, TriageRecord as TriageRecordSchema,
    PatientSearch
)
from app.services.ai_service import AIService

router = APIRouter()
ai_service = AIService()


@router.post("/patients/debug")
async def debug_patient_creation(request: dict):
    """Debug endpoint to see raw request data"""
    print(f"DEBUG: Raw request data: {request}")
    print(f"DEBUG: Request data type: {type(request)}")
    print(f"DEBUG: Request keys: {list(request.keys()) if isinstance(request, dict) else 'Not a dict'}")
    return {"received_data": request, "data_type": str(type(request))}

@router.post("/patients", response_model=PatientSchema)
async def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    """Create a new patient with automatic ticket number assignment"""
    print(f"DEBUG: Received patient data: {patient}")
    print(f"DEBUG: Patient data type: {type(patient)}")
    print(f"DEBUG: Patient dict: {patient.dict()}")
    
    # Get the next ticket number based on arrival time (FIFO)
    # Find the highest ticket number and add 1
    max_ticket = db.query(Patient.ticket_number).filter(
        Patient.ticket_number.isnot(None)
    ).order_by(Patient.ticket_number.desc()).first()
    
    next_ticket_number = 1
    if max_ticket and max_ticket[0]:
        next_ticket_number = max_ticket[0] + 1
    
    # Create patient data with ticket number
    patient_data = patient.dict()
    patient_data['ticket_number'] = next_ticket_number
    
    print(f"DEBUG: Assigning ticket number: {next_ticket_number}")
    
    db_patient = Patient(**patient_data)
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


@router.get("/patients", response_model=List[PatientWithTriage])
async def get_patients(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    search: Optional[str] = Query(None),
    triage_level: Optional[TriageLevel] = Query(None),
    db: Session = Depends(get_db)
):
    """Get patients with optional filtering and search"""
    query = db.query(Patient)
    
    if search:
        query = query.filter(
            (Patient.name.ilike(f"%{search}%")) |
            (Patient.complaint.ilike(f"%{search}%"))
        )
    
    if triage_level:
        # Join with triage records to filter by level
        query = query.join(TriageRecord).filter(TriageRecord.triage_level == triage_level)
    
    # Order by ticket number (FIFO - First In, First Out)
    # Patients with ticket numbers first, then by arrival time
    patients = query.order_by(
        Patient.ticket_number.asc().nullslast(),
        Patient.arrival_time.asc()
    ).offset(skip).limit(limit).all()
    
    # Convert to PatientWithTriage schema
    result = []
    for patient in patients:
        # Get latest triage record
        latest_triage = db.query(TriageRecord).filter(
            TriageRecord.patient_id == patient.id
        ).order_by(TriageRecord.created_at.desc()).first()
        
        # Calculate wait time
        wait_time = None
        if patient.arrival_time:
            wait_time = int((datetime.now() - patient.arrival_time).total_seconds() / 60)
        
        patient_data = PatientWithTriage(
            **patient.__dict__,
            triage_records=[latest_triage] if latest_triage else [],
            current_triage_level=latest_triage.triage_level if latest_triage else None,
            wait_time_minutes=wait_time
        )
        result.append(patient_data)
    
    return result


@router.get("/patients/{patient_id}", response_model=PatientWithTriage)
async def get_patient(patient_id: int, db: Session = Depends(get_db)):
    """Get a specific patient by ID"""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Get triage records
    triage_records = db.query(TriageRecord).filter(
        TriageRecord.patient_id == patient_id
    ).order_by(TriageRecord.created_at.desc()).all()
    
    # Get latest triage level
    latest_triage = triage_records[0] if triage_records else None
    
    # Calculate wait time
    wait_time = None
    if patient.arrival_time:
        wait_time = int((datetime.now() - patient.arrival_time).total_seconds() / 60)
    
    return PatientWithTriage(
        **patient.__dict__,
        triage_records=triage_records,
        current_triage_level=latest_triage.triage_level if latest_triage else None,
        wait_time_minutes=wait_time
    )


@router.put("/patients/{patient_id}", response_model=PatientSchema)
async def update_patient(
    patient_id: int, 
    patient_update: PatientUpdate, 
    db: Session = Depends(get_db)
):
    """Update patient information"""
    db_patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    update_data = patient_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_patient, field, value)
    
    db.commit()
    db.refresh(db_patient)
    return db_patient


@router.delete("/patients/{patient_id}")
async def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    """Delete a patient"""
    db_patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Delete associated triage records first
    db.query(TriageRecord).filter(TriageRecord.patient_id == patient_id).delete()
    
    db.delete(db_patient)
    db.commit()
    return {"message": "Patient deleted successfully"}


@router.post("/patients/{patient_id}/triage", response_model=TriageRecordSchema)
async def create_triage_record(
    patient_id: int, 
    triage: TriageCreate, 
    db: Session = Depends(get_db)
):
    """Create a new triage record for a patient"""
    try:
        print(f"DEBUG: Creating triage record for patient {patient_id}")
        print(f"DEBUG: Received triage data: {triage}")
        
        # Verify patient exists
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        print(f"DEBUG: Patient found: {patient.name}")
        
        # Create triage record
        db_triage = TriageRecord(
            patient_id=patient_id,
            staff_id=triage.staff_id,
            triage_level=triage.triage_level,
            assessment_notes=triage.assessment_notes,
            ai_recommendations=triage.ai_recommendations
        )
        
        print(f"DEBUG: Created triage record: {db_triage}")
        
        db.add(db_triage)
        db.commit()
        db.refresh(db_triage)
        
        print(f"DEBUG: Triage record saved with ID: {db_triage.id}")
        return db_triage
        
    except Exception as e:
        print(f"DEBUG: Error creating triage record: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create triage record: {str(e)}")


@router.put("/patients/{patient_id}/triage/{triage_id}", response_model=TriageRecordSchema)
async def update_triage_record(
    patient_id: int,
    triage_id: int,
    triage_update: TriageUpdate,
    db: Session = Depends(get_db)
):
    """Update a triage record"""
    db_triage = db.query(TriageRecord).filter(
        TriageRecord.id == triage_id,
        TriageRecord.patient_id == patient_id
    ).first()
    
    if not db_triage:
        raise HTTPException(status_code=404, detail="Triage record not found")
    
    update_data = triage_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_triage, field, value)
    
    db.commit()
    db.refresh(db_triage)
    return db_triage


@router.get("/patients/search", response_model=List[PatientWithTriage])
async def search_patients(
    name: Optional[str] = Query(None),
    complaint: Optional[str] = Query(None),
    triage_level: Optional[TriageLevel] = Query(None),
    min_age: Optional[int] = Query(None, ge=0),
    max_age: Optional[int] = Query(None, ge=0),
    db: Session = Depends(get_db)
):
    """Advanced patient search with multiple filters"""
    query = db.query(Patient)
    
    if name:
        query = query.filter(Patient.name.ilike(f"%{name}%"))
    
    if complaint:
        query = query.filter(Patient.complaint.ilike(f"%{complaint}%"))
    
    if min_age is not None:
        query = query.filter(Patient.age >= min_age)
    
    if max_age is not None:
        query = query.filter(Patient.age <= max_age)
    
    if triage_level:
        query = query.join(TriageRecord).filter(TriageRecord.triage_level == triage_level)
    
    patients = query.all()
    
    # Convert to PatientWithTriage schema
    result = []
    for patient in patients:
        latest_triage = db.query(TriageRecord).filter(
            TriageRecord.patient_id == patient.id
        ).order_by(TriageRecord.created_at.desc()).first()
        
        wait_time = None
        if patient.arrival_time:
            wait_time = int((datetime.now() - patient.arrival_time).total_seconds() / 60)
        
        patient_data = PatientWithTriage(
            **patient.__dict__,
            triage_records=[latest_triage] if latest_triage else [],
            current_triage_level=latest_triage.triage_level if latest_triage else None,
            wait_time_minutes=wait_time
        )
        result.append(patient_data)
    
    return result


@router.post("/patients/{patient_id}/triage/debug")
async def debug_triage_request(
    patient_id: int,
    request: dict,
    db: Session = Depends(get_db)
):
    """Debug endpoint to see what triage data is being received"""
    return {
        "patient_id": patient_id,
        "received_data": request,
        "data_type": str(type(request)),
        "keys": list(request.keys()) if isinstance(request, dict) else "Not a dict",
        "triage_level_value": request.get("triage_level") if isinstance(request, dict) else None,
        "triage_level_type": str(type(request.get("triage_level"))) if isinstance(request, dict) else None
    }
