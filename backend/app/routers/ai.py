from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict

from app.database import get_db
from app.models import Patient, TriageRecord, TriageLevel
from app.schemas import AITriageRequest, AITriageResponse, TriageValidationRequest, BatchTriageRequest, BatchTriageResponse
from app.services.ai_service import AIService

router = APIRouter()
ai_service = AIService()


@router.post("/ai/triage", response_model=AITriageResponse)
async def analyze_triage(
    request: AITriageRequest,
    db: Session = Depends(get_db)
):
    """Analyze patient vitals and complaint using AI to determine triage level"""
    # Verify patient exists
    patient = db.query(Patient).filter(Patient.id == request.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    try:
        # Convert Vitals schema to dict for AI service
        vitals_dict = {
            "heart_rate": request.vitals.heart_rate,
            "blood_pressure_systolic": request.vitals.blood_pressure_systolic,
            "blood_pressure_diastolic": request.vitals.blood_pressure_diastolic,
            "temperature": request.vitals.temperature,
            "oxygen_saturation": request.vitals.oxygen_saturation
        }
        
        # Get AI analysis
        ai_result = await ai_service.analyze_triage(vitals_dict, request.complaint)
        
        # Create triage record with AI recommendations
        # Convert string triage level back to enum
        triage_level_enum = TriageLevel(ai_result["triage_level"])
        triage_record = TriageRecord(
            patient_id=request.patient_id,
            triage_level=triage_level_enum,
            assessment_notes=f"AI Analysis - Confidence: {ai_result['confidence']:.2f}",
            ai_recommendations="\n".join(ai_result["recommendations"])
        )
        
        db.add(triage_record)
        db.commit()
        db.refresh(triage_record)
        
        # Return AI response
        return AITriageResponse(
            triage_level=ai_result["triage_level"],
            confidence=ai_result["confidence"],
            recommendations=ai_result["recommendations"],
            risk_factors=ai_result["risk_factors"],
            next_steps=ai_result["next_steps"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")


@router.get("/ai/health")
async def ai_health_check():
    """Check AI service health and configuration"""
    has_api_key = ai_service.openai_api_key is not None
    
    return {
        "status": "healthy",
        "ai_service": "available",
        "openai_configured": has_api_key,
        "model": ai_service.openai_model if has_api_key else "fallback_mode"
    }


@router.post("/ai/batch-triage", response_model=BatchTriageResponse)
async def batch_triage_analysis(
    request: BatchTriageRequest,
    db: Session = Depends(get_db)
):
    """Perform AI triage analysis on multiple patients"""
    print(f"DEBUG: Received batch triage request for {len(request.patient_ids)} patients")
    print(f"DEBUG: Patient IDs: {request.patient_ids}")
    results = []
    
    for patient_id in request.patient_ids:
        try:
            patient = db.query(Patient).filter(Patient.id == patient_id).first()
            if not patient:
                results.append({
                    "patient_id": patient_id,
                    "status": "error",
                    "message": "Patient not found"
                })
                continue
            
            # Prepare vitals data
            vitals = {
                "heart_rate": patient.heart_rate if patient.heart_rate is not None else 0,
                "blood_pressure_systolic": patient.blood_pressure_systolic if patient.blood_pressure_systolic is not None else 0,
                "blood_pressure_diastolic": patient.blood_pressure_diastolic if patient.blood_pressure_diastolic is not None else 0,
                "temperature": patient.temperature if patient.temperature is not None else 0,
                "oxygen_saturation": patient.oxygen_saturation if patient.oxygen_saturation is not None else 0
            }
            
            # Get AI analysis
            if not patient.complaint:
                results.append({
                    "patient_id": patient_id,
                    "status": "error",
                    "message": "Patient complaint is missing"
                })
                continue
                
            ai_result = await ai_service.analyze_triage(vitals, patient.complaint)
            
            # Create triage record
            # Convert string triage level back to enum
            triage_level_enum = TriageLevel(ai_result["triage_level"])
            triage_record = TriageRecord(
                patient_id=patient_id,
                triage_level=triage_level_enum,
                assessment_notes=f"Batch AI Analysis - Confidence: {ai_result['confidence']:.2f}",
                ai_recommendations="\n".join(ai_result["recommendations"])
            )
            
            db.add(triage_record)
            
            results.append({
                "patient_id": patient_id,
                "status": "success",
                "triage_level": ai_result["triage_level"],
                "confidence": ai_result["confidence"]
            })
            
        except Exception as e:
            results.append({
                "patient_id": patient_id,
                "status": "error",
                "message": str(e)
            })
    
    # Commit all successful triage records
    db.commit()
    
    return BatchTriageResponse(
        total_patients=len(request.patient_ids),
        successful=len([r for r in results if r["status"] == "success"]),
        failed=len([r for r in results if r["status"] == "error"]),
        results=results
    )


@router.get("/ai/insights")
async def get_ai_insights(db: Session = Depends(get_db)):
    """Get AI-generated insights and predictions"""
    try:
        # Gather historical data
        from datetime import datetime, timedelta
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
        insights = await ai_service.predict_insights(historical_data)
        
        return insights
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate AI insights: {str(e)}")


@router.post("/ai/validate-triage")
async def validate_triage_decision(
    request: TriageValidationRequest,
    db: Session = Depends(get_db)
):
    """Validate staff triage decision against AI recommendation"""
    try:
        print(f"DEBUG: Received request: {request}")
        print(f"DEBUG: patient_id: {request.patient_id}, staff_triage_level: {request.staff_triage_level}")
        
        patient = db.query(Patient).filter(Patient.id == request.patient_id).first()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Get AI recommendation
        vitals = {
            "heart_rate": patient.heart_rate,
            "blood_pressure_systolic": patient.blood_pressure_systolic,
            "blood_pressure_diastolic": patient.blood_pressure_diastolic,
            "temperature": patient.temperature,
            "oxygen_saturation": patient.oxygen_saturation
        }
        
        print(f"DEBUG: Patient vitals: {vitals}")
        print(f"DEBUG: Patient complaint: {patient.complaint}")
        
        ai_result = await ai_service.analyze_triage(vitals, patient.complaint)
        print(f"DEBUG: AI result: {ai_result}")
        
        # Compare staff vs AI decision
        staff_level = request.staff_triage_level.lower().strip()
        ai_level = ai_result["triage_level"].lower().strip()
        
        # Normalize triage levels for comparison
        triage_levels = ["non-urgent", "standard", "urgent", "critical"]
        
        # Map common variations
        level_mapping = {
            "non-urgent": "non-urgent",
            "nonurgent": "non-urgent",
            "standard": "standard",
            "urgent": "urgent",
            "critical": "critical",
            "crit": "critical"
        }
        
        staff_level_normalized = level_mapping.get(staff_level, staff_level)
        ai_level_normalized = level_mapping.get(ai_level, ai_level)
        
        agreement = staff_level_normalized == ai_level_normalized
        confidence = ai_result.get("confidence", 0.0)
        
        # Determine if there's a significant disagreement
        staff_index = triage_levels.index(staff_level_normalized) if staff_level_normalized in triage_levels else -1
        ai_index = triage_levels.index(ai_level_normalized) if ai_level_normalized in triage_levels else -1
        
        level_difference = abs(staff_index - ai_index) if staff_index >= 0 and ai_index >= 0 else 0
        significant_disagreement = level_difference > 1
        
        result = {
            "patient_id": request.patient_id,
            "staff_triage_level": request.staff_triage_level,
            "ai_triage_level": ai_result["triage_level"],
            "agreement": agreement,
            "confidence": confidence,
            "significant_disagreement": significant_disagreement,
            "ai_recommendations": ai_result.get("recommendations", []),
            "risk_factors": ai_result.get("risk_factors", [])
        }
        
        print(f"DEBUG: Returning result: {result}")
        return result
        
    except Exception as e:
        print(f"DEBUG: Error in validate_triage_decision: {e}")
        raise HTTPException(status_code=500, detail=f"Triage validation failed: {str(e)}")


@router.post("/ai/debug-request")
async def debug_request(request: dict):
    """Debug endpoint to see what request data is being received"""
    return {
        "received_data": request,
        "data_type": str(type(request)),
        "keys": list(request.keys()) if isinstance(request, dict) else "Not a dict"
    }
