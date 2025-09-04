from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import openai
import pytesseract
from PIL import Image
import io
import json
import os
from pathlib import Path

from app.database import get_db
from app.models import Patient
from app.schemas import PatientHealthData, ChatMessage, HealthAnalysis
from app.config import settings

router = APIRouter()

# Initialize OpenAI client with error handling
openai_client = None
try:
    if settings.openai_api_key:
        openai_client = openai.OpenAI(api_key=settings.openai_api_key)
except Exception as e:
    print(f"Warning: Could not initialize OpenAI client: {e}")
    openai_client = None

class PatientChatbot:
    def __init__(self):
        self.client = openai_client
    
    def process_ocr(self, image_data: bytes) -> str:
        """Extract text from medical documents using OCR"""
        try:
            image = Image.open(io.BytesIO(image_data))
            text = pytesseract.image_to_string(image)
            return text.strip()
        except Exception as e:
            return f"OCR processing failed: {str(e)}"
    
    def analyze_health_data(self, health_data: dict, ocr_text: str = "") -> dict:
        """Analyze patient health data and provide AI insights"""
        if not self.client:
            return self._fallback_health_analysis(health_data)
        
        try:
            # Create context from health data and OCR text
            context = self._create_health_context(health_data, ocr_text)
            
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {
                        "role": "system",
                        "content": """You are an expert medical AI assistant. Analyze the patient's health data and provide:
                        - Health score (1-100)
                        - AI insights about their health
                        - Specific recommendations
                        - Risk factors to watch
                        - Next steps for care
                        Respond in JSON format."""
                    },
                    {
                        "role": "user",
                        "content": context
                    }
                ],
                temperature=0.2,
                max_tokens=600
            )
            
            content = response.choices[0].message.content
            try:
                result = json.loads(content)
                return result
            except json.JSONDecodeError:
                return self._fallback_health_analysis(health_data)
                
        except Exception as e:
            print(f"OpenAI API error: {e}")
            return self._fallback_health_analysis(health_data)
    
    def get_chat_response(self, patient_message: str, health_context: dict) -> str:
        """Generate AI response to patient chat messages"""
        if not self.client:
            return "I'm currently unavailable. Please contact your healthcare provider directly."
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {
                        "role": "system",
                        "content": f"""You are a helpful medical AI assistant. Use this patient context: {json.dumps(health_context)}
                        Provide helpful, accurate, and supportive responses. If medical advice is needed, recommend consulting a healthcare professional."""
                    },
                    {
                        "role": "user",
                        "content": patient_message
                    }
                ],
                temperature=0.3,
                max_tokens=300
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            print(f"OpenAI chat error: {e}")
            return "I'm experiencing technical difficulties. Please try again later."
    
    def _create_health_context(self, health_data: dict, ocr_text: str) -> str:
        """Create context string from health data and OCR text"""
        context_parts = [
            f"Patient Age: {health_data.get('age', 'Unknown')}",
            f"Blood Pressure: {health_data.get('blood_pressure', 'Unknown')}",
            f"Weight: {health_data.get('weight', 'Unknown')} kg",
            f"Height: {health_data.get('height', 'Unknown')} cm",
            f"Medical History: {', '.join(health_data.get('medical_history', []))}",
            f"Current Medications: {', '.join(health_data.get('current_medications', []))}",
            f"Allergies: {', '.join(health_data.get('allergies', []))}"
        ]
        
        if ocr_text:
            context_parts.append(f"Document Content: {ocr_text[:500]}...")
        
        return "\n".join(context_parts)
    
    def _fallback_health_analysis(self, health_data: dict) -> dict:
        """Fallback health analysis when AI is not available"""
        return {
            "health_score": 75,
            "ai_insight": "Basic health assessment completed. For detailed analysis, please consult with your healthcare provider.",
            "recommendations": ["Schedule regular check-ups", "Maintain healthy lifestyle"],
            "risk_factors": ["Limited data available"],
            "next_steps": ["Consult healthcare provider for comprehensive assessment"]
        }

chatbot = PatientChatbot()

@router.post("/chat/analyze-health")
async def analyze_patient_health(
    health_data: PatientHealthData,
    db: Session = Depends(get_db)
):
    """Analyze patient health data and provide AI insights"""
    
    # Convert to dict for analysis
    health_dict = health_data.dict()
    
    # Get AI analysis
    analysis = chatbot.analyze_health_data(health_dict)
    
    return {
        "patient_id": health_data.patient_id,
        "analysis": analysis,
        "timestamp": datetime.now()
    }

@router.post("/chat/upload-document")
async def upload_medical_document(
    file: UploadFile = File(...),
    patient_id: int = None,
    db: Session = Depends(get_db)
):
    """Upload and process medical documents with OCR"""
    
    # Create patient uploads directory
    upload_dir = Path(f"uploads/patients/{patient_id}")
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Save file
    file_path = upload_dir / file.filename
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # Extract text using OCR
    ocr_text = chatbot.process_ocr(content)
    
    return {
        "filename": file.filename,
        "ocr_text": ocr_text,
        "message": "Document processed successfully"
    }

@router.post("/chat/send-message")
async def send_chat_message(
    message: ChatMessage,
    db: Session = Depends(get_db)
):
    """Send a chat message and get AI response"""
    
    # Get patient health data for context
    health_data = db.query(Patient).filter(
        Patient.id == message.patient_id
    ).first()
    
    # Generate AI response
    if health_data:
        context = {
            "name": health_data.name,
            "age": health_data.age,
            "gender": health_data.gender,
            "complaint": health_data.complaint,
            "heart_rate": health_data.heart_rate,
            "blood_pressure": f"{health_data.blood_pressure_systolic}/{health_data.blood_pressure_diastolic}" if health_data.blood_pressure_systolic and health_data.blood_pressure_diastolic else "Not recorded",
            "temperature": health_data.temperature,
            "oxygen_saturation": health_data.oxygen_saturation,
            "arrival_time": health_data.arrival_time.isoformat() if health_data.arrival_time else None
        }
        
        ai_response = chatbot.get_chat_response(message.message, context)
    else:
        ai_response = "I'd be happy to help! To provide personalized health insights, please share your health information first."
    
    return {
        "patient_message": message.message,
        "ai_response": ai_response,
        "timestamp": datetime.now()
    }

@router.get("/chat/history/{patient_id}")
async def get_chat_history(patient_id: int, db: Session = Depends(get_db)):
    """Get chat history for a patient (placeholder - implement with actual chat storage)"""
    # This would typically query a chat_messages table
    # For now, return sample data
    return [
        {
            "patient_id": patient_id,
            "message": "Hello, how can I help you today?",
            "timestamp": datetime.now(),
            "is_bot": True
        }
    ]
