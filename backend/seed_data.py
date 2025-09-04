#!/usr/bin/env python3
"""
Seed data script for MedAssist application
Populates the database with sample patients and triage records
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from datetime import datetime, timedelta
import random
from sqlalchemy.orm import Session

from app.database import SessionLocal, engine
from app.models import Base, Patient, Staff, TriageRecord, TriageLevel


def create_sample_staff():
    """Create sample Indian medical staff members"""
    staff_data = [
        {"name": "Dr. Rajesh Kumar", "role": "doctor", "email": "dr.rajesh.kumar@medassist.com"},
        {"name": "Dr. Priya Sharma", "role": "doctor", "email": "dr.priya.sharma@medassist.com"},
        {"name": "Dr. Amit Shah", "role": "doctor", "email": "dr.amit.shah@medassist.com"},
        {"name": "Dr. Sunita Patel", "role": "doctor", "email": "dr.sunita.patel@medassist.com"},
        {"name": "Nurse Lakshmi Devi", "role": "nurse", "email": "nurse.lakshmi.devi@medassist.com"},
        {"name": "Nurse Arjun Singh", "role": "nurse", "email": "nurse.arjun.singh@medassist.com"},
        {"name": "Nurse Meera Iyer", "role": "nurse", "email": "nurse.meera.iyer@medassist.com"},
        {"name": "Admin Harish Reddy", "role": "admin", "email": "admin.harish.reddy@medassist.com"},
        {"name": "Admin Kavita Joshi", "role": "admin", "email": "admin.kavita.joshi@medassist.com"}
    ]
    
    staff = []
    for data in staff_data:
        staff_member = Staff(**data)
        staff.append(staff_member)
    
    return staff


def create_sample_patients():
    """Create sample patients with realistic Indian hospital data"""
    patients_data = [
        {
            "name": "Rajesh Kumar", "age": 58, "gender": "Male",
            "complaint": "Chest pain radiating to left arm, sweating, shortness of breath for past 2 hours",
            "heart_rate": 110, "blood_pressure_systolic": 180, "blood_pressure_diastolic": 110,
            "temperature": 37.8, "oxygen_saturation": 89
        },
        {
            "name": "Lakshmi Devi", "age": 42, "gender": "Female",
            "complaint": "Severe abdominal pain, vomiting, unable to eat for 2 days",
            "heart_rate": 95, "blood_pressure_systolic": 140, "blood_pressure_diastolic": 90,
            "temperature": 38.2, "oxygen_saturation": 96
        },
        {
            "name": "Arjun Singh", "age": 23, "gender": "Male",
            "complaint": "Road traffic accident - head injury, bleeding from forehead, confusion",
            "heart_rate": 85, "blood_pressure_systolic": 120, "blood_pressure_diastolic": 80,
            "temperature": 36.9, "oxygen_saturation": 98
        },
        {
            "name": "Priya Sharma", "age": 35, "gender": "Female",
            "complaint": "High fever (39.5°C), severe headache, body aches, no appetite for 3 days",
            "heart_rate": 100, "blood_pressure_systolic": 130, "blood_pressure_diastolic": 85,
            "temperature": 39.5, "oxygen_saturation": 94
        },
        {
            "name": "Mohammed Rafiq", "age": 67, "gender": "Male",
            "complaint": "Unconscious, found by family, history of diabetes and hypertension",
            "heart_rate": 45, "blood_pressure_systolic": 85, "blood_pressure_diastolic": 55,
            "temperature": 35.8, "oxygen_saturation": 82
        },
        {
            "name": "Sunita Patel", "age": 28, "gender": "Female",
            "complaint": "Pregnancy complications - severe back pain, bleeding, 8 months pregnant",
            "heart_rate": 88, "blood_pressure_systolic": 135, "blood_pressure_diastolic": 88,
            "temperature": 37.1, "oxygen_saturation": 97
        },
        {
            "name": "Vikram Malhotra", "age": 45, "gender": "Male",
            "complaint": "Severe back pain after lifting heavy object, unable to walk properly",
            "heart_rate": 78, "blood_pressure_systolic": 125, "blood_pressure_diastolic": 82,
            "temperature": 36.8, "oxygen_saturation": 98
        },
        {
            "name": "Anjali Gupta", "age": 19, "gender": "Female",
            "complaint": "Food poisoning - severe diarrhea, vomiting, dehydration, weakness",
            "heart_rate": 92, "blood_pressure_systolic": 95, "blood_pressure_diastolic": 65,
            "temperature": 37.5, "oxygen_saturation": 96
        },
        {
            "name": "Harish Reddy", "age": 52, "gender": "Male",
            "complaint": "Chronic kidney disease - swelling in legs, fatigue, decreased urine output",
            "heart_rate": 82, "blood_pressure_systolic": 160, "blood_pressure_diastolic": 95,
            "temperature": 37.0, "oxygen_saturation": 93
        },
        {
            "name": "Meera Iyer", "age": 31, "gender": "Female",
            "complaint": "Anxiety attack - rapid breathing, chest tightness, feeling of panic",
            "heart_rate": 105, "blood_pressure_systolic": 145, "blood_pressure_diastolic": 90,
            "temperature": 36.9, "oxygen_saturation": 99
        },
        {
            "name": "Ramesh Verma", "age": 38, "gender": "Male",
            "complaint": "Industrial accident - chemical burn on right hand, severe pain, redness",
            "heart_rate": 88, "blood_pressure_systolic": 130, "blood_pressure_diastolic": 85,
            "temperature": 37.2, "oxygen_saturation": 97
        },
        {
            "name": "Kavita Joshi", "age": 26, "gender": "Female",
            "complaint": "Severe menstrual cramps, heavy bleeding, dizziness, weakness",
            "heart_rate": 90, "blood_pressure_systolic": 100, "blood_pressure_diastolic": 70,
            "temperature": 37.3, "oxygen_saturation": 95
        },
        {
            "name": "Suresh Menon", "age": 61, "gender": "Male",
            "complaint": "Stroke symptoms - slurred speech, right side weakness, confusion",
            "heart_rate": 75, "blood_pressure_systolic": 170, "blood_pressure_diastolic": 105,
            "temperature": 36.9, "oxygen_saturation": 96
        },
        {
            "name": "Deepika Nair", "age": 24, "gender": "Female",
            "complaint": "Severe toothache, facial swelling, unable to eat or sleep",
            "heart_rate": 82, "blood_pressure_systolic": 125, "blood_pressure_diastolic": 80,
            "temperature": 37.4, "oxygen_saturation": 98
        },
        {
            "name": "Amit Shah", "age": 49, "gender": "Male",
            "complaint": "Severe chest pain while exercising, sweating, nausea",
            "heart_rate": 115, "blood_pressure_systolic": 175, "blood_pressure_diastolic": 110,
            "temperature": 37.1, "oxygen_saturation": 91
        }
    ]
    
    patients = []
    for data in patients_data:
        # Set random arrival time within last 24 hours
        hours_ago = random.randint(0, 23)
        minutes_ago = random.randint(0, 59)
        arrival_time = datetime.now() - timedelta(hours=hours_ago, minutes=minutes_ago)
        
        patient = Patient(**data, arrival_time=arrival_time)
        patients.append(patient)
    
    return patients


def create_sample_triage_records(patients, staff):
    """Create sample triage records for Indian hospital patients"""
    triage_records = []
    
    # Define triage levels with realistic Indian hospital distribution
    triage_distribution = [
        (TriageLevel.CRITICAL, 0.20),  # Higher critical cases in Indian hospitals
        (TriageLevel.URGENT, 0.30),    # High urgent cases
        (TriageLevel.STANDARD, 0.35),  # Standard care cases
        (TriageLevel.NON_URGENT, 0.15) # Non-urgent cases
    ]
    
    # Realistic AI recommendations based on common Indian hospital scenarios
    ai_recommendations_map = {
        "chest pain": "Immediate ECG, cardiac markers, aspirin 325mg if no contraindications. Monitor vitals every 15 minutes.",
        "abdominal pain": "Abdominal examination, ultrasound abdomen, pain management. Consider surgical consultation if severe.",
        "head injury": "CT head scan, neurological assessment, monitor for signs of increased intracranial pressure.",
        "fever": "Blood culture, CBC, CRP, malaria test if endemic area. IV fluids if dehydrated.",
        "unconscious": "GCS assessment, blood glucose, CT brain, airway protection. Check for poisoning/drug overdose.",
        "pregnancy": "Fetal heart monitoring, ultrasound, obstetric consultation. Monitor for pre-eclampsia signs.",
        "back pain": "X-ray spine, pain management, physiotherapy referral. Rule out cauda equina syndrome.",
        "food poisoning": "IV fluids, anti-emetics, stool culture. Monitor for dehydration and electrolyte imbalance.",
        "kidney disease": "Renal function tests, electrolyte panel, ultrasound kidneys. Nephrology consultation.",
        "anxiety": "Vital signs monitoring, reassurance, consider psychiatric consultation if severe.",
        "chemical burn": "Immediate irrigation with water, assess burn depth, tetanus prophylaxis, surgical consultation.",
        "menstrual": "Pain management, check for anemia, gynecological examination if severe.",
        "stroke": "Immediate CT brain, blood pressure control, neurology consultation. Consider thrombolysis if within window.",
        "toothache": "Dental consultation, pain management, antibiotics if infection suspected.",
        "exercise": "ECG monitoring, cardiac enzymes, stress test if stable. Rule out acute coronary syndrome."
    }
    
    for patient in patients:
        # Assign triage level based on distribution
        rand = random.random()
        cumulative = 0
        assigned_level = TriageLevel.STANDARD
        
        for level, prob in triage_distribution:
            cumulative += prob
            if rand <= cumulative:
                assigned_level = level
                break
        
        # Assign staff member (random doctor or nurse)
        medical_staff = [s for s in staff if s.role in ["doctor", "nurse"]]
        assigned_staff = random.choice(medical_staff) if medical_staff else None
        
        # Generate realistic AI recommendations based on complaint
        ai_recommendations = "Monitor vitals closely. Consider additional diagnostic tests if symptoms persist."
        for key_phrase, recommendation in ai_recommendations_map.items():
            if key_phrase.lower() in patient.complaint.lower():
                ai_recommendations = recommendation
                break
        
        # Create triage record with realistic Indian hospital context
        triage_record = TriageRecord(
            patient_id=patient.id,
            staff_id=assigned_staff.id if assigned_staff else None,
            triage_level=assigned_level,
            assessment_notes=f"Initial assessment completed by {assigned_staff.name if assigned_staff else 'Staff'}. Patient presents with {patient.complaint.lower()}. Vitals recorded and documented.",
            ai_recommendations=ai_recommendations
        )
        
        triage_records.append(triage_record)
    
    return triage_records


def seed_database():
    """Main function to seed the database"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        print("Creating sample staff...")
        staff = create_sample_staff()
        for s in staff:
            db.add(s)
        db.commit()
        print(f"Created {len(staff)} staff members")
        
        print("Creating sample patients...")
        patients = create_sample_patients()
        for p in patients:
            db.add(p)
        db.commit()
        print(f"Created {len(patients)} patients")
        
        print("Creating sample triage records...")
        triage_records = create_sample_triage_records(patients, staff)
        for t in triage_records:
            db.add(t)
        db.commit()
        print(f"Created {len(triage_records)} triage records")
        
        print("Database seeding completed successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Starting MedAssist database seeding...")
    seed_database()
    print("Seeding completed!")
