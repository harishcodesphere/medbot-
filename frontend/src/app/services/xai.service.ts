import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface AIExplanation {
  decision: string;
  confidence: number;
  reasoning: string[];
  factors: AIFactor[];
  recommendations: string[];
  riskAssessment: RiskLevel;
  alternativeOptions: string[];
}

export interface AIFactor {
  name: string;
  value: any;
  weight: number;
  impact: 'positive' | 'negative' | 'neutral';
  description: string;
}

export interface RiskLevel {
  level: 'low' | 'medium' | 'high' | 'critical';
  score: number;
  factors: string[];
  mitigation: string[];
}

export interface TriageExplanation extends AIExplanation {
  triageLevel: 'Critical' | 'Urgent' | 'Standard' | 'Non-Urgent';
  waitTime: string;
  resourceAllocation: string[];
  escalationTriggers: string[];
}

export interface HealthAnalysisExplanation extends AIExplanation {
  healthScore: number;
  vitalSigns: VitalSignAnalysis[];
  riskFactors: string[];
  improvementAreas: string[];
  followUpRecommendations: string[];
}

export interface VitalSignAnalysis {
  name: string;
  value: any;
  normalRange: string;
  status: 'normal' | 'elevated' | 'low' | 'critical';
  explanation: string;
  recommendation: string;
}

@Injectable({
  providedIn: 'root'
})
export class XAIService {

  constructor() { }

  // Triage Decision Explanation
  explainTriageDecision(patientData: any, triageResult: any): Observable<TriageExplanation> {
    const explanation: TriageExplanation = {
      decision: `Patient assigned ${triageResult.triage_level} priority`,
      confidence: triageResult.confidence || 0.85,
      triageLevel: triageResult.triage_level,
      waitTime: this.calculateWaitTime(triageResult.triage_level),
      reasoning: this.generateTriageReasoning(patientData, triageResult),
      factors: this.analyzeTriageFactors(patientData, triageResult),
      recommendations: this.generateTriageRecommendations(patientData, triageResult),
      riskAssessment: this.assessTriageRisk(patientData, triageResult),
      alternativeOptions: this.getAlternativeTriageOptions(patientData, triageResult),
      resourceAllocation: this.getResourceAllocation(triageResult.triage_level),
      escalationTriggers: this.getEscalationTriggers(patientData, triageResult)
    };

    return of(explanation);
  }

  // Health Analysis Explanation
  explainHealthAnalysis(healthData: any, analysisResult: any): Observable<HealthAnalysisExplanation> {
    const explanation: HealthAnalysisExplanation = {
      decision: `Health score: ${analysisResult.health_score}/100`,
      confidence: analysisResult.confidence || 0.80,
      healthScore: analysisResult.health_score,
      reasoning: this.generateHealthReasoning(healthData, analysisResult),
      factors: this.analyzeHealthFactors(healthData, analysisResult),
      recommendations: analysisResult.recommendations || [],
      riskAssessment: this.assessHealthRisk(healthData, analysisResult),
      alternativeOptions: this.getAlternativeHealthOptions(healthData, analysisResult),
      vitalSigns: this.analyzeVitalSigns(healthData),
      riskFactors: this.identifyRiskFactors(healthData, analysisResult),
      improvementAreas: this.identifyImprovementAreas(healthData, analysisResult),
      followUpRecommendations: this.generateFollowUpRecommendations(healthData, analysisResult)
    };

    return of(explanation);
  }

  // Document Analysis Explanation
  explainDocumentAnalysis(documentData: any, analysisResult: any): Observable<AIExplanation> {
    const explanation: AIExplanation = {
      decision: `Document analyzed: ${analysisResult.document_type || 'Medical Document'}`,
      confidence: analysisResult.confidence || 0.75,
      reasoning: this.generateDocumentReasoning(documentData, analysisResult),
      factors: this.analyzeDocumentFactors(documentData, analysisResult),
      recommendations: this.generateDocumentRecommendations(analysisResult),
      riskAssessment: this.assessDocumentRisk(documentData, analysisResult),
      alternativeOptions: this.getAlternativeDocumentOptions(analysisResult)
    };

    return of(explanation);
  }

  // Private helper methods for triage explanations
  private generateTriageReasoning(patientData: any, triageResult: any): string[] {
    const reasoning: string[] = [];
    
    if (patientData.heart_rate > 120) {
      reasoning.push(`Elevated heart rate (${patientData.heart_rate} bpm) indicates potential cardiovascular stress`);
    }
    
    if (patientData.blood_pressure_systolic > 180) {
      reasoning.push(`High systolic blood pressure (${patientData.blood_pressure_systolic} mmHg) suggests hypertension crisis`);
    }
    
    if (patientData.temperature > 38.5) {
      reasoning.push(`Fever (${patientData.temperature}°C) indicates possible infection requiring immediate attention`);
    }
    
    if (patientData.oxygen_saturation < 90) {
      reasoning.push(`Low oxygen saturation (${patientData.oxygen_saturation}%) indicates respiratory distress`);
    }
    
    if (patientData.complaint?.toLowerCase().includes('chest pain')) {
      reasoning.push(`Chest pain complaint requires immediate cardiac evaluation`);
    }
    
    if (patientData.complaint?.toLowerCase().includes('difficulty breathing')) {
      reasoning.push(`Respiratory distress requires urgent assessment`);
    }

    return reasoning;
  }

  private analyzeTriageFactors(patientData: any, triageResult: any): AIFactor[] {
    const factors: AIFactor[] = [];

    // Heart Rate Analysis
    if (patientData.heart_rate) {
      factors.push({
        name: 'Heart Rate',
        value: `${patientData.heart_rate} bpm`,
        weight: 0.25,
        impact: patientData.heart_rate > 120 ? 'negative' : patientData.heart_rate < 60 ? 'negative' : 'positive',
        description: `Heart rate of ${patientData.heart_rate} bpm is ${patientData.heart_rate > 120 ? 'elevated' : patientData.heart_rate < 60 ? 'low' : 'normal'}`
      });
    }

    // Blood Pressure Analysis
    if (patientData.blood_pressure_systolic && patientData.blood_pressure_diastolic) {
      factors.push({
        name: 'Blood Pressure',
        value: `${patientData.blood_pressure_systolic}/${patientData.blood_pressure_diastolic} mmHg`,
        weight: 0.30,
        impact: patientData.blood_pressure_systolic > 180 ? 'negative' : 'positive',
        description: `Blood pressure reading indicates ${patientData.blood_pressure_systolic > 180 ? 'hypertensive crisis' : 'normal range'}`
      });
    }

    // Temperature Analysis
    if (patientData.temperature) {
      factors.push({
        name: 'Temperature',
        value: `${patientData.temperature}°C`,
        weight: 0.20,
        impact: patientData.temperature > 38.5 ? 'negative' : 'positive',
        description: `Body temperature suggests ${patientData.temperature > 38.5 ? 'fever/infection' : 'normal range'}`
      });
    }

    // Oxygen Saturation Analysis
    if (patientData.oxygen_saturation) {
      factors.push({
        name: 'Oxygen Saturation',
        value: `${patientData.oxygen_saturation}%`,
        weight: 0.25,
        impact: patientData.oxygen_saturation < 90 ? 'negative' : 'positive',
        description: `Oxygen levels are ${patientData.oxygen_saturation < 90 ? 'critically low' : 'adequate'}`
      });
    }

    return factors;
  }

  private generateTriageRecommendations(patientData: any, triageResult: any): string[] {
    const recommendations: string[] = [];

    if (triageResult.triage_level === 'Critical') {
      recommendations.push('Immediate physician assessment required');
      recommendations.push('Continuous vital signs monitoring');
      recommendations.push('Prepare emergency interventions');
    } else if (triageResult.triage_level === 'Urgent') {
      recommendations.push('Physician assessment within 30 minutes');
      recommendations.push('Regular vital signs monitoring');
      recommendations.push('Prepare for potential escalation');
    } else if (triageResult.triage_level === 'Standard') {
      recommendations.push('Physician assessment within 2 hours');
      recommendations.push('Routine vital signs monitoring');
      recommendations.push('Patient comfort measures');
    } else {
      recommendations.push('Physician assessment within 4 hours');
      recommendations.push('Basic monitoring');
      recommendations.push('Patient education and discharge planning');
    }

    return recommendations;
  }

  private assessTriageRisk(patientData: any, triageResult: any): RiskLevel {
    let riskScore = 0;
    const riskFactors: string[] = [];
    const mitigation: string[] = [];

    if (patientData.heart_rate > 120) {
      riskScore += 30;
      riskFactors.push('Tachycardia');
      mitigation.push('Cardiac monitoring');
    }

    if (patientData.blood_pressure_systolic > 180) {
      riskScore += 40;
      riskFactors.push('Hypertensive crisis');
      mitigation.push('Blood pressure management');
    }

    if (patientData.temperature > 38.5) {
      riskScore += 25;
      riskFactors.push('Fever');
      mitigation.push('Antipyretic treatment');
    }

    if (patientData.oxygen_saturation < 90) {
      riskScore += 50;
      riskFactors.push('Hypoxemia');
      mitigation.push('Oxygen therapy');
    }

    let level: 'low' | 'medium' | 'high' | 'critical';
    if (riskScore >= 80) level = 'critical';
    else if (riskScore >= 60) level = 'high';
    else if (riskScore >= 30) level = 'medium';
    else level = 'low';

    return { level, score: riskScore, factors: riskFactors, mitigation };
  }

  private calculateWaitTime(triageLevel: string): string {
    switch (triageLevel) {
      case 'Critical': return 'Immediate (0-5 minutes)';
      case 'Urgent': return '30 minutes';
      case 'Standard': return '2 hours';
      case 'Non-Urgent': return '4 hours';
      default: return 'To be determined';
    }
  }

  private getResourceAllocation(triageLevel: string): string[] {
    switch (triageLevel) {
      case 'Critical':
        return ['Emergency physician', 'Critical care nurse', 'Respiratory therapist', 'Cardiac monitoring'];
      case 'Urgent':
        return ['Emergency physician', 'Registered nurse', 'Vital signs monitoring'];
      case 'Standard':
        return ['General physician', 'Nurse practitioner', 'Basic monitoring'];
      case 'Non-Urgent':
        return ['General physician', 'Medical assistant'];
      default:
        return ['Standard care team'];
    }
  }

  private getEscalationTriggers(patientData: any, triageResult: any): string[] {
    const triggers: string[] = [];

    if (patientData.heart_rate > 120) {
      triggers.push('Heart rate increases above 130 bpm');
    }

    if (patientData.blood_pressure_systolic > 180) {
      triggers.push('Blood pressure increases above 200 mmHg');
    }

    if (patientData.temperature > 38.5) {
      triggers.push('Temperature rises above 39°C');
    }

    if (patientData.oxygen_saturation < 90) {
      triggers.push('Oxygen saturation drops below 85%');
    }

    triggers.push('Patient reports worsening symptoms');
    triggers.push('New symptoms develop');

    return triggers;
  }

  private getAlternativeTriageOptions(patientData: any, triageResult: any): string[] {
    const alternatives: string[] = [];

    if (triageResult.triage_level === 'Critical') {
      alternatives.push('Consider urgent level if vitals stabilize');
    } else if (triageResult.triage_level === 'Urgent') {
      alternatives.push('Escalate to critical if condition worsens');
      alternatives.push('Downgrade to standard if condition improves');
    } else if (triageResult.triage_level === 'Standard') {
      alternatives.push('Escalate to urgent if new symptoms appear');
      alternatives.push('Downgrade to non-urgent if stable');
    } else {
      alternatives.push('Escalate to standard if symptoms worsen');
    }

    return alternatives;
  }

  // Health analysis helper methods
  private generateHealthReasoning(healthData: any, analysisResult: any): string[] {
    const reasoning: string[] = [];
    
    if (healthData.age > 65) {
      reasoning.push(`Age (${healthData.age}) increases risk for certain conditions`);
    }
    
    if (healthData.weight && healthData.height) {
      const bmi = healthData.weight / Math.pow(healthData.height / 100, 2);
      reasoning.push(`BMI of ${bmi.toFixed(1)} indicates ${bmi > 30 ? 'obesity' : bmi > 25 ? 'overweight' : 'normal weight'}`);
    }
    
    if (healthData.medical_history?.length > 0) {
      reasoning.push(`Medical history includes ${healthData.medical_history.length} conditions`);
    }
    
    return reasoning;
  }

  private analyzeHealthFactors(healthData: any, analysisResult: any): AIFactor[] {
    const factors: AIFactor[] = [];

    if (healthData.age) {
      factors.push({
        name: 'Age',
        value: `${healthData.age} years`,
        weight: 0.20,
        impact: healthData.age > 65 ? 'negative' : 'positive',
        description: `Age factor: ${healthData.age > 65 ? 'increased risk' : 'lower risk'}`
      });
    }

    if (healthData.weight && healthData.height) {
      const bmi = healthData.weight / Math.pow(healthData.height / 100, 2);
      factors.push({
        name: 'BMI',
        value: bmi.toFixed(1),
        weight: 0.25,
        impact: bmi > 30 ? 'negative' : bmi > 25 ? 'negative' : 'positive',
        description: `Body Mass Index indicates ${bmi > 30 ? 'obesity' : bmi > 25 ? 'overweight' : 'healthy weight'}`
      });
    }

    return factors;
  }

  private assessHealthRisk(healthData: any, analysisResult: any): RiskLevel {
    let riskScore = 0;
    const riskFactors: string[] = [];
    const mitigation: string[] = [];

    if (healthData.age > 65) {
      riskScore += 20;
      riskFactors.push('Advanced age');
      mitigation.push('Regular health screenings');
    }

    if (healthData.weight && healthData.height) {
      const bmi = healthData.weight / Math.pow(healthData.height / 100, 2);
      if (bmi > 30) {
        riskScore += 30;
        riskFactors.push('Obesity');
        mitigation.push('Weight management program');
      }
    }

    if (healthData.medical_history?.length > 2) {
      riskScore += 25;
      riskFactors.push('Multiple medical conditions');
      mitigation.push('Comprehensive care management');
    }

    let level: 'low' | 'medium' | 'high' | 'critical';
    if (riskScore >= 60) level = 'high';
    else if (riskScore >= 40) level = 'medium';
    else level = 'low';

    return { level, score: riskScore, factors: riskFactors, mitigation };
  }

  private analyzeVitalSigns(healthData: any): VitalSignAnalysis[] {
    const vitalSigns: VitalSignAnalysis[] = [];

    if (healthData.heart_rate) {
      vitalSigns.push({
        name: 'Heart Rate',
        value: `${healthData.heart_rate} bpm`,
        normalRange: '60-100 bpm',
        status: healthData.heart_rate > 100 ? 'elevated' : healthData.heart_rate < 60 ? 'low' : 'normal',
        explanation: `Heart rate is ${healthData.heart_rate > 100 ? 'above normal' : healthData.heart_rate < 60 ? 'below normal' : 'within normal range'}`,
        recommendation: healthData.heart_rate > 100 ? 'Consider cardiac evaluation' : healthData.heart_rate < 60 ? 'Monitor for bradycardia' : 'Continue monitoring'
      });
    }

    if (healthData.blood_pressure_systolic && healthData.blood_pressure_diastolic) {
      vitalSigns.push({
        name: 'Blood Pressure',
        value: `${healthData.blood_pressure_systolic}/${healthData.blood_pressure_diastolic} mmHg`,
        normalRange: '<120/80 mmHg',
        status: healthData.blood_pressure_systolic > 140 ? 'elevated' : 'normal',
        explanation: `Blood pressure is ${healthData.blood_pressure_systolic > 140 ? 'elevated' : 'normal'}`,
        recommendation: healthData.blood_pressure_systolic > 140 ? 'Blood pressure management needed' : 'Continue monitoring'
      });
    }

    return vitalSigns;
  }

  private identifyRiskFactors(healthData: any, analysisResult: any): string[] {
    const riskFactors: string[] = [];

    if (healthData.age > 65) riskFactors.push('Advanced age');
    if (healthData.medical_history?.length > 0) riskFactors.push('Previous medical conditions');
    if (healthData.current_medications?.length > 0) riskFactors.push('Multiple medications');
    if (healthData.allergies?.length > 0) riskFactors.push('Known allergies');

    return riskFactors;
  }

  private identifyImprovementAreas(healthData: any, analysisResult: any): string[] {
    const areas: string[] = [];

    if (healthData.weight && healthData.height) {
      const bmi = healthData.weight / Math.pow(healthData.height / 100, 2);
      if (bmi > 25) areas.push('Weight management');
    }

    areas.push('Regular exercise');
    areas.push('Balanced nutrition');
    areas.push('Stress management');

    return areas;
  }

  private generateFollowUpRecommendations(healthData: any, analysisResult: any): string[] {
    const recommendations: string[] = [];

    recommendations.push('Schedule regular health checkups');
    recommendations.push('Monitor vital signs regularly');
    recommendations.push('Follow prescribed medication regimen');

    if (healthData.medical_history?.length > 0) {
      recommendations.push('Continue specialist care for existing conditions');
    }

    return recommendations;
  }

  private getAlternativeHealthOptions(healthData: any, analysisResult: any): string[] {
    return [
      'Consult with specialist for detailed evaluation',
      'Consider additional diagnostic tests',
      'Implement lifestyle modifications',
      'Seek second opinion if needed'
    ];
  }

  // Document analysis helper methods
  private generateDocumentReasoning(documentData: any, analysisResult: any): string[] {
    return [
      'Document content analyzed using OCR technology',
      'Medical terminology identified and processed',
      'Key findings extracted and categorized',
      'Relevant information integrated with patient profile'
    ];
  }

  private analyzeDocumentFactors(documentData: any, analysisResult: any): AIFactor[] {
    return [
      {
        name: 'Document Type',
        value: analysisResult.document_type || 'Unknown',
        weight: 0.30,
        impact: 'neutral',
        description: 'Type of medical document analyzed'
      },
      {
        name: 'Content Quality',
        value: analysisResult.content_quality || 'Good',
        weight: 0.25,
        impact: 'positive',
        description: 'Quality of document content and readability'
      },
      {
        name: 'Medical Terms',
        value: analysisResult.medical_terms_count || 0,
        weight: 0.25,
        impact: 'positive',
        description: 'Number of medical terms identified'
      },
      {
        name: 'Confidence Score',
        value: `${(analysisResult.confidence * 100).toFixed(1)}%`,
        weight: 0.20,
        impact: 'positive',
        description: 'AI confidence in analysis accuracy'
      }
    ];
  }

  private generateDocumentRecommendations(analysisResult: any): string[] {
    return [
      'Review extracted information for accuracy',
      'Integrate findings with patient medical history',
      'Schedule follow-up if new conditions identified',
      'Update patient care plan based on findings'
    ];
  }

  private assessDocumentRisk(documentData: any, analysisResult: any): RiskLevel {
    return {
      level: 'low',
      score: 10,
      factors: ['Document analysis completed'],
      mitigation: ['Standard review process']
    };
  }

  private getAlternativeDocumentOptions(analysisResult: any): string[] {
    return [
      'Manual review by medical professional',
      'Additional document analysis',
      'Cross-reference with other medical records',
      'Consult with specialist for interpretation'
    ];
  }
}
