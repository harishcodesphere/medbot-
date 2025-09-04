from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from typing import List, Optional
from datetime import datetime, timedelta
import pandas as pd
import numpy as np

from app.database import get_db
from app.models import Patient, TriageRecord, Staff
from app.schemas import AnalyticsSummary, HourlyArrival, TriageDistribution, PerformanceMetrics, AIInsights, StaffPortalStats, StaffPerformance, StaffSchedule

router = APIRouter()

@router.get("/analytics/summary", response_model=AnalyticsSummary)
async def get_analytics_summary(db: Session = Depends(get_db)):
    """Get comprehensive analytics summary"""
    try:
        # Get current time for calculations
        now = datetime.now()
        
        # Get total patients
        total_patients = db.query(Patient).count()
        
        # Get patients by triage level - count distinct patients with each triage level
        critical_patients = db.query(Patient).join(TriageRecord).filter(
            TriageRecord.triage_level == "Critical"
        ).distinct().count()
        
        urgent_patients = db.query(Patient).join(TriageRecord).filter(
            TriageRecord.triage_level == "Urgent"
        ).distinct().count()
        
        standard_patients = db.query(Patient).join(TriageRecord).filter(
            TriageRecord.triage_level == "Standard"
        ).distinct().count()
        
        non_urgent_patients = db.query(Patient).join(TriageRecord).filter(
            TriageRecord.triage_level == "Non-Urgent"
        ).distinct().count()
        
        # Calculate wait times - only for patients who haven't been seen yet
        patients_with_triage = db.query(Patient).join(TriageRecord).all()
        
        if patients_with_triage:
            # Calculate average wait time for patients still waiting
            wait_times = []
            for p in patients_with_triage:
                if p.arrival_time:
                    wait_time_minutes = (now - p.arrival_time).total_seconds() / 60
                    # Cap wait time at 24 hours (1440 minutes) to avoid unrealistic numbers
                    wait_time_minutes = min(wait_time_minutes, 1440)
                    wait_times.append(wait_time_minutes)
            
            average_wait_time = sum(wait_times) / len(wait_times) if wait_times else 0
            # Round to 1 decimal place for better display
            average_wait_time = round(average_wait_time, 1)
            
            # Calculate wait time by category
            critical_wait_time = 0
            urgent_wait_time = 0
            standard_wait_time = 0
            non_urgent_wait_time = 0
            
            critical_count = 0
            urgent_count = 0
            standard_count = 0
            non_urgent_count = 0
            
            for patient in patients_with_triage:
                if patient.triage_records:
                    triage_level = patient.triage_records[0].triage_level
                    wait_time = (now - patient.arrival_time).total_seconds() / 60
                    
                    if triage_level == "Critical":
                        critical_wait_time += wait_time
                        critical_count += 1
                    elif triage_level == "Urgent":
                        urgent_wait_time += wait_time
                        urgent_count += 1
                    elif triage_level == "Standard":
                        standard_wait_time += wait_time
                        standard_count += 1
                    elif triage_level == "Non-Urgent":
                        non_urgent_wait_time += wait_time
                        non_urgent_count += 1
            
            critical_wait_time = critical_wait_time / critical_count if critical_count > 0 else 0
            urgent_wait_time = urgent_wait_time / urgent_count if urgent_count > 0 else 0
            standard_wait_time = standard_wait_time / standard_count if standard_count > 0 else 0
            non_urgent_wait_time = non_urgent_wait_time / non_urgent_count if non_urgent_count > 0 else 0
        else:
            average_wait_time = 0
            critical_wait_time = 0
            urgent_wait_time = 0
            standard_wait_time = 0
            non_urgent_wait_time = 0
        
        return AnalyticsSummary(
            total_patients=total_patients,
            critical_patients=critical_patients,
            urgent_patients=urgent_patients,
            standard_patients=standard_patients,
            non_urgent_patients=non_urgent_patients,
            average_wait_time=average_wait_time,
            critical_wait_time=critical_wait_time,
            urgent_wait_time=urgent_wait_time,
            standard_wait_time=standard_wait_time,
            non_urgent_wait_time=non_urgent_wait_time
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get analytics summary: {str(e)}")

@router.get("/analytics/hourly-arrivals", response_model=List[HourlyArrival])
async def get_hourly_arrivals(
    date: Optional[str] = Query(None, description="Date in YYYY-MM-DD format"),
    db: Session = Depends(get_db)
):
    """Get hourly patient arrivals for a specific date"""
    try:
        print(f"DEBUG: Getting hourly arrivals for date: {date}")
        
        # Default to today if no date provided
        target_date = datetime.now().date()
        
        # Parse date if provided
        if date:
            try:
                target_date = datetime.strptime(date, "%Y-%m-%d").date()
            except ValueError:
                raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
        
        print(f"DEBUG: Target date: {target_date}")
        
        # Get patients for the target date
        start_datetime = datetime.combine(target_date, datetime.min.time())
        end_datetime = datetime.combine(target_date, datetime.max.time())
        
        print(f"DEBUG: Querying patients between {start_datetime} and {end_datetime}")
        
        patients = db.query(Patient).filter(
            and_(
                Patient.arrival_time >= start_datetime,
                Patient.arrival_time <= end_datetime
            )
        ).all()
        
        print(f"DEBUG: Found {len(patients)} patients for the date")
        
        # Group by hour
        hourly_data = {}
        for patient in patients:
            hour = patient.arrival_time.hour
            hourly_data[hour] = hourly_data.get(hour, 0) + 1
        
        # Create response for all 24 hours
        hourly_arrivals = []
        for hour in range(24):
            hourly_arrivals.append(HourlyArrival(
                hour=hour,
                count=hourly_data.get(hour, 0)
            ))
        
        print(f"DEBUG: Returning hourly arrivals: {hourly_arrivals}")
        return hourly_arrivals
        
    except Exception as e:
        print(f"DEBUG: Error in get_hourly_arrivals: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get hourly arrivals: {str(e)}")

@router.get("/analytics/triage-distribution", response_model=List[TriageDistribution])
async def get_triage_distribution(db: Session = Depends(get_db)):
    """Get distribution of patients by triage level"""
    try:
        # Get total patients with triage
        total_patients = db.query(Patient).join(TriageRecord).count()
        
        if total_patients == 0:
            return []
        
        # Get count by triage level
        triage_counts = db.query(
            TriageRecord.triage_level,
            func.count(TriageRecord.id).label('count')
        ).group_by(TriageRecord.triage_level).all()
        
        # Calculate percentages
        triage_distribution = []
        for level, count in triage_counts:
            percentage = (count / total_patients) * 100
            triage_distribution.append(TriageDistribution(
                level=level,
                count=count,
                percentage=round(percentage, 2)
            ))
        
        return triage_distribution
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get triage distribution: {str(e)}")

@router.get("/analytics/performance", response_model=PerformanceMetrics)
async def get_performance_metrics(db: Session = Depends(get_db)):
    """Get performance metrics including wait times and utilization"""
    try:
        # Get current time
        end_date = datetime.now()
        
        # Get recent patients (last 24 hours)
        yesterday = datetime.now() - timedelta(days=1)
        
        recent_patients = db.query(Patient).filter(
            Patient.arrival_time >= yesterday
        ).all()
        
        if recent_patients:
            # Calculate wait time by category
            wait_time_by_category = {}
            
            for patient in recent_patients:
                if patient.triage_records:
                    triage_level = patient.triage_records[0].triage_level
                    wait_time = (datetime.now() - patient.arrival_time).total_seconds() / 60
                    
                    if triage_level not in wait_time_by_category:
                        wait_time_by_category[triage_level] = []
                    wait_time_by_category[triage_level].append(wait_time)
            
            # Calculate averages
            for category in wait_time_by_category:
                wait_time_by_category[category] = sum(wait_time_by_category[category]) / len(wait_time_by_category[category])
        else:
            wait_time_by_category = {}
        
        # Calculate staff utilization (simplified)
        total_staff = db.query(Staff).filter(Staff.is_active == True).count()
        active_staff = db.query(Staff).filter(
            and_(
                Staff.is_active == True,
                Staff.id.in_([1, 2, 3])  # Placeholder - could track actual active staff
            )
        ).count()
        
        staff_utilization = (active_staff / total_staff * 100) if total_staff > 0 else 0
        
        # Calculate bed occupancy (simplified)
        # In a real system, you'd track actual bed assignments
        total_beds = 20  # Placeholder
        occupied_beds = min(len(recent_patients), total_beds)
        bed_occupancy = (occupied_beds / total_beds * 100) if total_beds > 0 else 0
        
        return PerformanceMetrics(
            wait_time_by_category=wait_time_by_category,
            staff_utilization=round(staff_utilization, 2),
            bed_occupancy=round(bed_occupancy, 2)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get performance metrics: {str(e)}")

@router.get("/analytics/peak-times")
async def get_peak_times(db: Session = Depends(get_db)):
    """Get peak arrival times and patterns"""
    try:
        # Get recent patients (last 4 hours)
        four_hours_ago = datetime.now() - timedelta(hours=4)
        
        recent_patients = db.query(Patient).filter(
            Patient.arrival_time >= four_hours_ago
        ).all()
        
        if not recent_patients:
            return {"message": "No recent patient data available"}
        
        # Group by hour
        hourly_counts = {}
        for patient in recent_patients:
            hour = patient.arrival_time.hour
            hourly_counts[hour] = hourly_counts.get(hour, 0) + 1
        
        # Find peak hours
        peak_hours = sorted(hourly_counts.items(), key=lambda x: x[1], reverse=True)[:3]
        
        return {
            "peak_hours": [{"hour": hour, "count": count} for hour, count in peak_hours],
            "total_recent_patients": len(recent_patients),
            "analysis_period": "Last 4 hours"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get peak times: {str(e)}")

@router.get("/analytics/staff-performance", response_model=List[StaffPerformance])
async def get_staff_performance(db: Session = Depends(get_db)):
    """Get staff performance metrics"""
    try:
        # Get recent data (last 24 hours)
        yesterday = datetime.now() - timedelta(days=1)
        
        # Get all staff
        staff_members = db.query(Staff).filter(Staff.is_active == True).all()
        
        performance_data = []
        for staff in staff_members:
            # Get patients handled by this staff member
            patients_handled = db.query(TriageRecord).filter(
                and_(
                    TriageRecord.staff_id == staff.id,
                    TriageRecord.created_at >= yesterday
                )
            ).count()
            
            # Calculate average response time (simplified)
            # In a real system, you'd track actual response times
            average_response_time = 15.0  # Placeholder
            
            # Calculate triage accuracy (simplified)
            # In a real system, you'd compare triage decisions with outcomes
            triage_accuracy = 85.0  # Placeholder
            
            # Get critical cases handled
            critical_cases = db.query(TriageRecord).filter(
                and_(
                    TriageRecord.staff_id == staff.id,
                    TriageRecord.triage_level == "Critical",
                    TriageRecord.created_at >= yesterday
                )
            ).count()
            
            # Get last active time
            last_active = datetime.now()  # Placeholder - could track actual last activity
            
            performance_data.append(StaffPerformance(
                staff_id=staff.id,
                staff_name=staff.name,
                role=staff.role,
                patients_handled=patients_handled,
                average_response_time=average_response_time,
                triage_accuracy=triage_accuracy,
                critical_cases_handled=critical_cases,
                last_active=last_active
            ))
        
        return performance_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get staff performance: {str(e)}")

@router.get("/analytics/staff-schedule", response_model=List[StaffSchedule])
async def get_staff_schedule(db: Session = Depends(get_db)):
    """Get current staff schedule and status"""
    try:
        # Get all active staff
        staff_members = db.query(Staff).filter(Staff.is_active == True).all()
        
        schedule_data = []
        for staff in staff_members:
            # Get current time
            current_time = datetime.now()
            
            # Simple shift logic (placeholder)
            # In a real system, you'd have actual shift schedules
            if 6 <= current_time.hour < 18:  # 6 AM to 6 PM
                shift_start = datetime.combine(current_time.date(), datetime.min.time().replace(hour=6))
                shift_end = datetime.combine(current_time.date(), datetime.min.time().replace(hour=18))
                current_status = "on_duty"
            else:
                shift_start = datetime.combine(current_time.date(), datetime.min.time().replace(hour=18))
                shift_end = datetime.combine(current_time.date(), datetime.min.time().replace(hour=6))
                current_status = "off_duty"
            
            # Get assigned patients
            assigned_patients = db.query(TriageRecord).filter(
                and_(
                    TriageRecord.staff_id == staff.id,
                    TriageRecord.created_at >= yesterday
                )
            ).count()
            
            schedule_data.append(StaffSchedule(
                staff_id=staff.id,
                staff_name=staff.name,
                role=staff.role,
                shift_start=shift_start,
                shift_end=shift_end,
                current_status=current_status,
                assigned_patients=assigned_patients
            ))
        
        return schedule_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get staff schedule: {str(e)}")

@router.get("/analytics/staff-portal-stats", response_model=StaffPortalStats)
async def get_staff_portal_stats(db: Session = Depends(get_db)):
    """Get comprehensive staff portal statistics"""
    try:
        # Get staff counts
        total_staff = db.query(Staff).filter(Staff.is_active == True).count()
        active_staff = db.query(Staff).filter(
            and_(
                Staff.is_active == True,
                Staff.id.in_([1, 2, 3])  # Placeholder - could track actual active staff
            )
        ).count()
        
        # Get role-specific counts
        doctors_on_duty = db.query(Staff).filter(
            and_(
                Staff.role == "doctor",
                Staff.is_active == True
            )
        ).count()
        
        nurses_on_duty = db.query(Staff).filter(
            and_(
                Staff.role == "nurse",
                Staff.is_active == True
            )
        ).count()
        
        # Calculate utilization
        staff_utilization = (active_staff / total_staff * 100) if total_staff > 0 else 0
        
        # Get average response time
        # In a real system, you'd calculate this from actual data
        average_response_time = 15.0  # Placeholder
        
        # Get critical case handling
        yesterday = datetime.now() - timedelta(days=1)
        critical_case_handling = db.query(TriageRecord).filter(
            and_(
                TriageRecord.triage_level == "Critical",
                TriageRecord.created_at >= yesterday
            )
        ).count()
        
        # Get staff performance data
        staff_performance = await get_staff_performance(db)
        
        return StaffPortalStats(
            total_staff=total_staff,
            active_staff=active_staff,
            doctors_on_duty=doctors_on_duty,
            nurses_on_duty=nurses_on_duty,
            staff_utilization=round(staff_utilization, 2),
            average_response_time=average_response_time,
            critical_case_handling=critical_case_handling,
            staff_performance=staff_performance
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get staff portal stats: {str(e)}")

@router.get("/analytics/ai-insights", response_model=AIInsights)
async def get_ai_insights(db: Session = Depends(get_db)):
    """Get AI-generated insights and predictions"""
    try:
        # Gather historical data
        yesterday = datetime.now() - timedelta(days=1)
        
        historical_data = {
            "total_patients": db.query(Patient).filter(
                Patient.arrival_time >= yesterday
            ).count(),
            "avg_wait_time": 0.0,
            "critical_cases": db.query(Patient).join(TriageRecord).filter(
                TriageRecord.triage_level == "Critical"
            ).count(),
            "peak_hours": []
        }
        
        # Calculate average wait time
        patients = db.query(Patient).filter(Patient.arrival_time >= yesterday).all()
        if patients:
            total_wait = sum([
                (datetime.now() - p.arrival_time).total_seconds() / 60
                for p in patients if p.arrival_time
            ])
            historical_data["avg_wait_time"] = total_wait / len(patients)
        
        # Get AI insights
        from app.services.ai_service import AIService
        ai_service = AIService()
        insights = await ai_service.predict_insights(historical_data)
        
        return insights
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get AI insights: {str(e)}")

@router.get("/analytics/test")
async def test_analytics():
    """Test endpoint to verify analytics router is working"""
    return {"message": "Analytics router is working", "status": "ok"}
