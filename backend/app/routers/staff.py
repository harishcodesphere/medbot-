from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
from datetime import datetime, timedelta

from app.database import get_db
from app.models import Staff, Patient, TriageRecord, TriageLevel
from app.schemas import (
    StaffCreate, StaffUpdate, Staff as StaffSchema,
    StaffPerformance, StaffSchedule, StaffPortalStats
)

router = APIRouter()


@router.post("/staff", response_model=StaffSchema)
async def create_staff(staff: StaffCreate, db: Session = Depends(get_db)):
    """Create a new staff member"""
    # Check if email already exists
    existing_staff = db.query(Staff).filter(Staff.email == staff.email).first()
    if existing_staff:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_staff = Staff(**staff.dict())
    db.add(db_staff)
    db.commit()
    db.refresh(db_staff)
    return db_staff


@router.get("/staff", response_model=List[StaffSchema])
async def get_staff(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    role: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    db: Session = Depends(get_db)
):
    """Get staff members with optional filtering"""
    query = db.query(Staff)
    
    if role:
        query = query.filter(Staff.role == role)
    
    if is_active is not None:
        query = query.filter(Staff.is_active == is_active)
    
    staff = query.offset(skip).limit(limit).all()
    return staff


@router.get("/staff/{staff_id}", response_model=StaffSchema)
async def get_staff_member(staff_id: int, db: Session = Depends(get_db)):
    """Get a specific staff member by ID"""
    staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff member not found")
    return staff


@router.put("/staff/{staff_id}", response_model=StaffSchema)
async def update_staff(staff_id: int, staff_update: StaffUpdate, db: Session = Depends(get_db)):
    """Update staff member information"""
    db_staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not db_staff:
        raise HTTPException(status_code=404, detail="Staff member not found")
    
    # Check email uniqueness if updating email
    if staff_update.email and staff_update.email != db_staff.email:
        existing_staff = db.query(Staff).filter(Staff.email == staff_update.email).first()
        if existing_staff:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    # Update fields
    for field, value in staff_update.dict(exclude_unset=True).items():
        setattr(db_staff, field, value)
    
    db.commit()
    db.refresh(db_staff)
    return db_staff


@router.delete("/staff/{staff_id}")
async def deactivate_staff(staff_id: int, db: Session = Depends(get_db)):
    """Deactivate a staff member (soft delete)"""
    db_staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not db_staff:
        raise HTTPException(status_code=404, detail="Staff member not found")
    
    db_staff.is_active = False
    db.commit()
    return {"message": "Staff member deactivated successfully"}


@router.get("/staff/portal/stats", response_model=StaffPortalStats)
async def get_staff_portal_stats(db: Session = Depends(get_db)):
    """Get comprehensive staff portal statistics"""
    # Total staff counts
    total_staff = db.query(Staff).count()
    active_staff = db.query(Staff).filter(Staff.is_active == True).count()
    doctors_on_duty = db.query(Staff).filter(
        Staff.role == "doctor", 
        Staff.is_active == True
    ).count()
    nurses_on_duty = db.query(Staff).filter(
        Staff.role == "nurse", 
        Staff.is_active == True
    ).count()
    
    # Staff performance metrics
    staff_performance = []
    active_staff_members = db.query(Staff).filter(Staff.is_active == True).all()
    
    for staff_member in active_staff_members:
        # Count patients handled by this staff member
        patients_handled = db.query(TriageRecord).filter(
            TriageRecord.staff_id == staff_member.id
        ).count()
        
        # Calculate average response time (simplified)
        triage_records = db.query(TriageRecord).filter(
            TriageRecord.staff_id == staff_member.id
        ).all()
        
        response_times = []
        critical_cases = 0
        
        for record in triage_records:
            # Get patient arrival time
            patient = db.query(Patient).filter(Patient.id == record.patient_id).first()
            if patient and patient.arrival_time:
                response_time = (record.created_at - patient.arrival_time).total_seconds() / 60
                response_times.append(response_time)
            
            # Count critical cases
            if record.triage_level == TriageLevel.CRITICAL:
                critical_cases += 1
        
        avg_response_time = sum(response_times) / len(response_times) if response_times else 0
        
        # Calculate triage accuracy (simplified - could be enhanced with AI feedback)
        triage_accuracy = 95.0  # Placeholder - could be calculated from AI confidence scores
        
        staff_performance.append(StaffPerformance(
            staff_id=staff_member.id,
            staff_name=staff_member.name,
            role=staff_member.role,
            patients_handled=patients_handled,
            average_response_time=round(avg_response_time, 2),
            triage_accuracy=triage_accuracy,
            critical_cases_handled=critical_cases,
            last_active=datetime.now()  # Placeholder - could track actual last activity
        ))
    
    # Calculate overall staff utilization
    total_patients = db.query(Patient).count()
    staff_utilization = min(100.0, (total_patients / max(active_staff, 1)) * 20)  # Simplified calculation
    
    # Overall average response time
    all_response_times = []
    all_triage_records = db.query(TriageRecord).all()
    for record in all_triage_records:
        patient = db.query(Patient).filter(Patient.id == record.patient_id).first()
        if patient and patient.arrival_time:
            response_time = (record.created_at - patient.arrival_time).total_seconds() / 60
            all_response_times.append(response_time)
    
    overall_avg_response = sum(all_response_times) / len(all_response_times) if all_response_times else 0
    
    # Critical cases being handled
    critical_cases_handling = db.query(TriageRecord).filter(
        TriageRecord.triage_level == TriageLevel.CRITICAL
    ).count()
    
    return StaffPortalStats(
        total_staff=total_staff,
        active_staff=active_staff,
        doctors_on_duty=doctors_on_duty,
        nurses_on_duty=nurses_on_duty,
        staff_utilization=round(staff_utilization, 2),
        average_response_time=round(overall_avg_response, 2),
        critical_case_handling=critical_cases_handling,
        staff_performance=staff_performance
    )


@router.get("/staff/performance", response_model=List[StaffPerformance])
async def get_staff_performance(
    role: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Get detailed staff performance metrics"""
    query = db.query(Staff).filter(Staff.is_active == True)
    
    if role:
        query = query.filter(Staff.role == role)
    
    staff_members = query.all()
    performance_data = []
    
    for staff_member in staff_members:
        # Similar logic as in portal stats
        patients_handled = db.query(TriageRecord).filter(
            TriageRecord.staff_id == staff_member.id
        ).count()
        
        triage_records = db.query(TriageRecord).filter(
            TriageRecord.staff_id == staff_member.id
        ).all()
        
        response_times = []
        critical_cases = 0
        
        for record in triage_records:
            patient = db.query(Patient).filter(Patient.id == record.patient_id).first()
            if patient and patient.arrival_time:
                response_time = (record.created_at - patient.arrival_time).total_seconds() / 60
                response_times.append(response_time)
            
            if record.triage_level == TriageLevel.CRITICAL:
                critical_cases += 1
        
        avg_response_time = sum(response_times) / len(response_times) if response_times else 0
        triage_accuracy = 95.0  # Placeholder
        
        performance_data.append(StaffPerformance(
            staff_id=staff_member.id,
            staff_name=staff_member.name,
            role=staff_member.role,
            patients_handled=patients_handled,
            average_response_time=round(avg_response_time, 2),
            triage_accuracy=triage_accuracy,
            critical_cases_handled=critical_cases,
            last_active=datetime.now()
        ))
    
    return performance_data


@router.get("/staff/schedule", response_model=List[StaffSchedule])
async def get_staff_schedule(db: Session = Depends(get_db)):
    """Get current staff schedule and status"""
    active_staff = db.query(Staff).filter(Staff.is_active == True).all()
    schedule_data = []
    
    for staff_member in active_staff:
        # Simplified schedule logic - in real implementation, this would come from a schedule system
        # Get current time
        current_time = datetime.now()
        
        # Simulate shift times (8 AM to 8 PM for doctors, 6 AM to 6 PM for nurses)
        if staff_member.role == "doctor":
            shift_start = current_time.replace(hour=8, minute=0, second=0, microsecond=0)
            shift_end = current_time.replace(hour=20, minute=0, second=0, microsecond=0)
        else:
            shift_start = current_time.replace(hour=6, minute=0, second=0, microsecond=0)
            shift_end = current_time.replace(hour=18, minute=0, second=0, microsecond=0)
        
        # Determine current status
        if current_time < shift_start or current_time > shift_end:
            current_status = "off_duty"
        else:
            # Check if staff is currently handling patients
            active_patients = db.query(TriageRecord).filter(
                TriageRecord.staff_id == staff_member.id,
                TriageRecord.created_at >= current_time - timedelta(hours=1)
            ).count()
            
            if active_patients > 0:
                current_status = "emergency_call"
            else:
                current_status = "on_duty"
        
        # Count assigned patients (recent triage records)
        assigned_patients = db.query(TriageRecord).filter(
            TriageRecord.staff_id == staff_member.id,
            TriageRecord.created_at >= current_time - timedelta(hours=4)
        ).count()
        
        schedule_data.append(StaffSchedule(
            staff_id=staff_member.id,
            staff_name=staff_member.name,
            role=staff_member.role,
            shift_start=shift_start,
            shift_end=shift_end,
            current_status=current_status,
            assigned_patients=assigned_patients
        ))
    
    return schedule_data
