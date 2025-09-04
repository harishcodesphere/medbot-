import openai
from typing import List, Optional
from app.config import settings
from app.models import TriageLevel
import json
import logging

logger = logging.getLogger(__name__)


class AIService:
    def __init__(self):
        self.openai_client = None
        self.openai_model = settings.openai_model
        
        if not settings.openai_api_key:
            logger.warning("OpenAI API key not configured. AI features will be limited.")
        else:
            try:
                self.openai_client = openai.OpenAI(api_key=settings.openai_api_key)
                logger.info("OpenAI client initialized successfully")
            except Exception as e:
                logger.error(f"Failed to initialize OpenAI client: {e}")
                self.openai_client = None
                logger.warning("AI features will use fallback mode")
    
    async def analyze_triage(self, vitals: dict, complaint: str) -> dict:
        """
        Analyze patient vitals and complaint to determine triage level
        """
        if not self.openai_client:
            # Fallback logic when AI is not available
            return self._fallback_triage_analysis(vitals, complaint)
        
        try:
            # Prepare the prompt for GPT
            prompt = self._create_triage_prompt(vitals, complaint)
            
            # Use the new OpenAI API syntax
            response = self.openai_client.chat.completions.create(
                model=self.openai_model,
                messages=[
                    {
                        "role": "system",
                        "content": """You are an expert emergency medicine triage nurse. 
                        Analyze the patient's vitals and complaint to determine the appropriate triage level.
                        Respond with a JSON object containing:
                        - triage_level: "Critical", "Urgent", "Standard", or "Non-Urgent"
                        - confidence: float between 0 and 1
                        - recommendations: list of immediate actions
                        - risk_factors: list of concerning factors
                        - next_steps: list of next actions"""
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.1,
                max_tokens=500
            )
            
            # Parse the response
            content = response.choices[0].message.content
            try:
                result = json.loads(content)
                return result
            except json.JSONDecodeError:
                logger.error(f"Failed to parse AI response: {content}")
                return self._fallback_triage_analysis(vitals, complaint)
                
        except Exception as e:
            logger.error(f"AI service error: {str(e)}")
            return self._fallback_triage_analysis(vitals, complaint)
    
    async def predict_insights(self, historical_data: dict) -> dict:
        """
        Generate AI insights and predictions based on historical data
        """
        if not self.openai_client:
            return self._fallback_insights()
        
        try:
            prompt = self._create_insights_prompt(historical_data)
            
            # Use the new OpenAI API syntax
            response = self.openai_client.chat.completions.create(
                model=self.openai_model,
                messages=[
                    {
                        "role": "system",
                        "content": """You are an expert healthcare analytics AI. 
                        Analyze the provided data and generate insights about:
                        - Predicted peak times
                        - Staffing recommendations
                        - Bed demand predictions
                        - Smart recommendations for improvement
                        Respond in JSON format."""
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.2,
                max_tokens=800
            )
            
            content = response.choices[0].message.content
            try:
                result = json.loads(content)
                return result
            except json.JSONDecodeError:
                logger.error(f"Failed to parse AI insights response: {content}")
                return self._fallback_insights()
                
        except Exception as e:
            logger.error(f"AI insights error: {str(e)}")
            return self._fallback_insights()
    
    def _create_triage_prompt(self, vitals: dict, complaint: str) -> str:
        """Create a structured prompt for triage analysis"""
        # Convert vitals dict to readable format
        vitals_str = ""
        if isinstance(vitals, dict):
            vitals_str = "\n".join([f"- {key}: {value}" for key, value in vitals.items() if value is not None])
        else:
            # Handle Vitals schema object
            vitals_str = f"""
            - Heart Rate: {getattr(vitals, 'heart_rate', 'Not provided')}
            - Blood Pressure: {getattr(vitals, 'blood_pressure_systolic', 'Not provided')}/{getattr(vitals, 'blood_pressure_diastolic', 'Not provided')}
            - Temperature: {getattr(vitals, 'temperature', 'Not provided')}°C
            - Oxygen Saturation: {getattr(vitals, 'oxygen_saturation', 'Not provided')}%
            """
        
        prompt = f"""
        Patient Complaint: {complaint}
        
        Vital Signs:
        {vitals_str}
        
        Please analyze these vitals and complaint to determine the appropriate triage level.
        Consider:
        - Vital sign abnormalities
        - Complaint severity
        - Risk factors
        - Urgency of care needed
        """
        return prompt
    
    def _create_insights_prompt(self, historical_data: dict) -> str:
        """Create a prompt for generating insights"""
        prompt = f"""
        Historical Data Summary:
        - Total Patients: {historical_data.get('total_patients', 0)}
        - Average Wait Time: {historical_data.get('avg_wait_time', 0)} minutes
        - Critical Cases: {historical_data.get('critical_cases', 0)}
        - Peak Hours: {historical_data.get('peak_hours', [])}
        
        Generate insights and predictions based on this data.
        """
        return prompt
    
    def _fallback_triage_analysis(self, vitals: dict, complaint: str) -> dict:
        """Fallback triage logic when AI is not available"""
        # Simple rule-based triage
        triage_level = TriageLevel.STANDARD
        confidence = 0.6
        
        # Check for critical vitals
        hr = vitals.get('heart_rate')
        bp_sys = vitals.get('blood_pressure_systolic')
        bp_dia = vitals.get('blood_pressure_diastolic')
        temp = vitals.get('temperature')
        o2 = vitals.get('oxygen_saturation')
        
        if hr and (hr < 50 or hr > 120):
            triage_level = TriageLevel.URGENT
            confidence = 0.8
        if bp_sys and bp_sys > 180:
            triage_level = TriageLevel.URGENT
            confidence = 0.8
        if o2 and o2 < 90:
            triage_level = TriageLevel.CRITICAL
            confidence = 0.9
        
        # Check complaint keywords
        critical_keywords = ['chest pain', 'shortness of breath', 'unconscious', 'seizure']
        urgent_keywords = ['fever', 'bleeding', 'severe pain', 'dizziness']
        
        complaint_lower = complaint.lower()
        if any(keyword in complaint_lower for keyword in critical_keywords):
            triage_level = TriageLevel.CRITICAL
            confidence = 0.85
        elif any(keyword in complaint_lower for keyword in urgent_keywords):
            triage_level = TriageLevel.URGENT
            confidence = 0.75
        
        return {
            "triage_level": triage_level.value,
            "confidence": confidence,
            "recommendations": ["Monitor vitals", "Assess patient condition"],
            "risk_factors": ["Limited data available"],
            "next_steps": ["Complete full assessment", "Update triage as needed"]
        }
    
    def _fallback_insights(self) -> dict:
        """Fallback insights when AI is not available"""
        return {
            "predicted_peak_time": "2:00 PM - 6:00 PM",
            "staffing_recommendations": [
                "Maintain current staffing levels",
                "Monitor patient flow patterns"
            ],
            "bed_demand_prediction": 15,
            "smart_recommendations": [
                "Implement triage protocols",
                "Optimize patient flow",
                "Regular staff training"
            ]
        }
