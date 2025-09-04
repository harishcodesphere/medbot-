import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface RiskFactor {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  evidence: string;
  recommendation: string;
  category: 'cardiovascular' | 'respiratory' | 'neurological' | 'infectious' | 'metabolic' | 'other';
}

export interface RiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  factors: RiskFactor[];
  recommendations: string[];
  nextReviewTime: Date;
  clinicalGuidelines: string[];
}

export interface Drug {
  id: string;
  name: string;
  genericName: string;
  category: string;
  dosageForms: string[];
  commonDosages: string[];
  contraindications: string[];
  sideEffects: string[];
  interactions: string[];
  pregnancyCategory: string;
  monitoring: string[];
}

export interface Prescription {
  id: string;
  drug: Drug;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  startDate: Date;
  endDate?: Date;
  prescribedBy: string;
  status: 'active' | 'discontinued' | 'completed';
  monitoringRequired: string[];
  contraindications: string[];
  interactions: string[];
}

export interface ClinicalGuideline {
  id: string;
  condition: string;
  title: string;
  recommendations: string[];
  evidenceLevel: 'A' | 'B' | 'C';
  source: string;
  lastUpdated: Date;
}

@Injectable({
  providedIn: 'root'
})
export class MedicalService {
  private baseUrl = 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) {}

  // Risk Assessment Methods
  assessPatientRisk(patient: any): Observable<RiskAssessment> {
    const riskFactors = this.analyzeRiskFactors(patient);
    const riskScore = this.calculateRiskScore(riskFactors);
    const overallRisk = this.determineOverallRisk(riskScore);
    
    return of({
      overallRisk,
      riskScore,
      factors: riskFactors,
      recommendations: this.generateRecommendations(riskFactors, overallRisk),
      nextReviewTime: this.calculateNextReviewTime(overallRisk),
      clinicalGuidelines: this.getRelevantGuidelines(patient.complaint)
    });
  }

  private analyzeRiskFactors(patient: any): RiskFactor[] {
    const factors: RiskFactor[] = [];
    
    // Cardiovascular Risk Assessment
    if (patient.heart_rate) {
      if (patient.heart_rate > 100 || patient.heart_rate < 60) {
        factors.push({
          id: 'tachycardia_bradycardia',
          name: patient.heart_rate > 100 ? 'Tachycardia' : 'Bradycardia',
          severity: patient.heart_rate > 120 || patient.heart_rate < 50 ? 'high' : 'medium',
          description: `Heart rate of ${patient.heart_rate} bpm is outside normal range`,
          evidence: 'Clinical observation and vital signs monitoring',
          recommendation: patient.heart_rate > 100 ? 
            'Consider cardiac evaluation, ECG, and potential beta-blocker therapy' :
            'Evaluate for cardiac conduction abnormalities, consider pacemaker evaluation',
          category: 'cardiovascular'
        });
      }
    }

    if (patient.blood_pressure_systolic && patient.blood_pressure_diastolic) {
      if (patient.blood_pressure_systolic >= 140 || patient.blood_pressure_diastolic >= 90) {
        factors.push({
          id: 'hypertension',
          name: 'Hypertension',
          severity: patient.blood_pressure_systolic >= 180 || patient.blood_pressure_diastolic >= 110 ? 'critical' : 'high',
          description: `Blood pressure ${patient.blood_pressure_systolic}/${patient.blood_pressure_diastolic} mmHg indicates hypertension`,
          evidence: 'JNC 8 Guidelines for hypertension management',
          recommendation: 'Immediate blood pressure control, consider ACE inhibitor or ARB therapy',
          category: 'cardiovascular'
        });
      }
    }

    // Respiratory Risk Assessment
    if (patient.oxygen_saturation) {
      if (patient.oxygen_saturation < 95) {
        factors.push({
          id: 'hypoxemia',
          name: 'Hypoxemia',
          severity: patient.oxygen_saturation < 90 ? 'critical' : 'high',
          description: `Oxygen saturation of ${patient.oxygen_saturation}% indicates hypoxemia`,
          evidence: 'Pulse oximetry and arterial blood gas analysis',
          recommendation: 'Supplemental oxygen therapy, consider chest X-ray and ABG',
          category: 'respiratory'
        });
      }
    }

    // Temperature Assessment
    if (patient.temperature) {
      if (patient.temperature > 38.3 || patient.temperature < 36.0) {
        factors.push({
          id: 'fever_hypothermia',
          name: patient.temperature > 38.3 ? 'Fever' : 'Hypothermia',
          severity: patient.temperature > 39.5 || patient.temperature < 35.0 ? 'critical' : 'high',
          description: `Temperature of ${patient.temperature}°C indicates ${patient.temperature > 38.3 ? 'fever' : 'hypothermia'}`,
          evidence: 'Core temperature measurement',
          recommendation: patient.temperature > 38.3 ? 
            'Antipyretic therapy, infection workup, blood cultures' :
            'Rewarming protocol, evaluate for sepsis or environmental exposure',
          category: 'infectious'
        });
      }
    }

    // Age-related Risk Factors
    if (patient.age >= 65) {
      factors.push({
        id: 'elderly_risk',
        name: 'Advanced Age Risk',
        severity: 'medium',
        description: `Patient age ${patient.age} years increases risk for complications`,
        evidence: 'Geriatric medicine guidelines',
        recommendation: 'Comprehensive geriatric assessment, fall risk evaluation',
        category: 'other'
      });
    }

    // Complaint-based Risk Assessment
    if (patient.complaint) {
      const complaint = patient.complaint.toLowerCase();
      
      if (complaint.includes('chest pain')) {
        factors.push({
          id: 'chest_pain',
          name: 'Chest Pain',
          severity: 'critical',
          description: 'Chest pain requires immediate cardiac evaluation',
          evidence: 'ACLS guidelines for chest pain evaluation',
          recommendation: 'ECG, cardiac enzymes, chest X-ray, consider stress testing',
          category: 'cardiovascular'
        });
      }
      
      if (complaint.includes('shortness of breath') || complaint.includes('dyspnea')) {
        factors.push({
          id: 'dyspnea',
          name: 'Dyspnea',
          severity: 'high',
          description: 'Shortness of breath indicates potential respiratory or cardiac compromise',
          evidence: 'Respiratory assessment guidelines',
          recommendation: 'Chest X-ray, ABG, consider CT pulmonary angiogram',
          category: 'respiratory'
        });
      }
      
      if (complaint.includes('headache') && patient.age > 50) {
        factors.push({
          id: 'thunderclap_headache',
          name: 'Thunderclap Headache Risk',
          severity: 'critical',
          description: 'Sudden severe headache in older patient requires immediate evaluation',
          evidence: 'Neurological emergency guidelines',
          recommendation: 'CT head, lumbar puncture, consider CTA/MRA',
          category: 'neurological'
        });
      }
    }

    return factors;
  }

  private calculateRiskScore(factors: RiskFactor[]): number {
    let score = 0;
    factors.forEach(factor => {
      switch (factor.severity) {
        case 'low': score += 1; break;
        case 'medium': score += 2; break;
        case 'high': score += 3; break;
        case 'critical': score += 4; break;
      }
    });
    return score;
  }

  private determineOverallRisk(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= 8) return 'critical';
    if (score >= 5) return 'high';
    if (score >= 3) return 'medium';
    return 'low';
  }

  private generateRecommendations(factors: RiskFactor[], overallRisk: string): string[] {
    const recommendations: string[] = [];
    
    if (overallRisk === 'critical') {
      recommendations.push('Immediate physician evaluation required');
      recommendations.push('Consider ICU admission');
      recommendations.push('Continuous monitoring of vital signs');
    }
    
    if (factors.some(f => f.category === 'cardiovascular')) {
      recommendations.push('Cardiology consultation recommended');
      recommendations.push('ECG and cardiac enzymes');
    }
    
    if (factors.some(f => f.category === 'respiratory')) {
      recommendations.push('Pulmonology consultation if symptoms persist');
      recommendations.push('Chest imaging studies');
    }
    
    if (factors.some(f => f.severity === 'critical')) {
      recommendations.push('Emergency department evaluation');
      recommendations.push('Family notification of critical status');
    }
    
    return recommendations;
  }

  private calculateNextReviewTime(risk: string): Date {
    const now = new Date();
    switch (risk) {
      case 'critical': return new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes
      case 'high': return new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours
      case 'medium': return new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours
      case 'low': return new Date(now.getTime() + 8 * 60 * 60 * 1000); // 8 hours
      default: return new Date(now.getTime() + 4 * 60 * 60 * 1000);
    }
  }

  private getRelevantGuidelines(complaint: string): string[] {
    const guidelines: string[] = [];
    const complaintLower = complaint.toLowerCase();
    
    if (complaintLower.includes('chest pain')) {
      guidelines.push('ACLS Chest Pain Protocol');
      guidelines.push('AHA/ACC Guidelines for Chest Pain Evaluation');
    }
    
    if (complaintLower.includes('shortness of breath')) {
      guidelines.push('ATS/ERS Guidelines for Dyspnea');
      guidelines.push('Pulmonary Embolism Rule-out Criteria');
    }
    
    if (complaintLower.includes('fever')) {
      guidelines.push('IDSA Guidelines for Fever of Unknown Origin');
      guidelines.push('Sepsis-3 Criteria');
    }
    
    return guidelines;
  }

  // Drug Database Methods
  searchDrugs(query: string): Observable<Drug[]> {
    // In a real application, this would call a drug database API
    // For now, we'll use a comprehensive drug database
    const drugs = this.getDrugDatabase();
    const filtered = drugs.filter(drug => 
      drug.name.toLowerCase().includes(query.toLowerCase()) ||
      drug.genericName.toLowerCase().includes(query.toLowerCase())
    );
    return of(filtered.slice(0, 20)); // Limit to 20 results
  }

  getDrugById(id: string): Observable<Drug | null> {
    const drugs = this.getDrugDatabase();
    const drug = drugs.find(d => d.id === id);
    return of(drug || null);
  }

  checkDrugInteractions(drugIds: string[]): Observable<any[]> {
    // In a real application, this would call a drug interaction API
    const interactions = this.getDrugInteractions();
    return of(interactions.filter(interaction => 
      drugIds.includes(interaction.drug1) && drugIds.includes(interaction.drug2)
    ));
  }

  // Prescription Methods
  createPrescription(prescription: Partial<Prescription>): Observable<Prescription> {
    const newPrescription: Prescription = {
      id: Date.now().toString(),
      drug: prescription.drug!,
      dosage: prescription.dosage!,
      frequency: prescription.frequency!,
      duration: prescription.duration!,
      instructions: prescription.instructions || '',
      startDate: new Date(),
      prescribedBy: 'Dr. Smith', // In real app, get from auth service
      status: 'active',
      monitoringRequired: prescription.drug?.monitoring || [],
      contraindications: prescription.drug?.contraindications || [],
      interactions: []
    };
    
    return of(newPrescription);
  }

  // Comprehensive Drug Database
  private getDrugDatabase(): Drug[] {
    return [
      {
        id: 'aspirin',
        name: 'Aspirin',
        genericName: 'Acetylsalicylic Acid',
        category: 'NSAID/Antiplatelet',
        dosageForms: ['Tablet', 'Chewable Tablet', 'Suppository'],
        commonDosages: ['81mg', '325mg', '650mg'],
        contraindications: ['Active bleeding', 'Peptic ulcer disease', 'Allergy to salicylates'],
        sideEffects: ['GI bleeding', 'Nausea', 'Tinnitus', 'Reye syndrome in children'],
        interactions: ['Warfarin', 'Methotrexate', 'ACE inhibitors'],
        pregnancyCategory: 'D',
        monitoring: ['Hemoglobin', 'Platelet count', 'Renal function']
      },
      {
        id: 'metformin',
        name: 'Metformin',
        genericName: 'Metformin HCl',
        category: 'Antidiabetic',
        dosageForms: ['Tablet', 'Extended Release Tablet'],
        commonDosages: ['500mg', '850mg', '1000mg'],
        contraindications: ['Renal impairment (eGFR <30)', 'Lactic acidosis', 'Severe heart failure'],
        sideEffects: ['GI upset', 'Lactic acidosis', 'Vitamin B12 deficiency'],
        interactions: ['Contrast media', 'Alcohol', 'Cimetidine'],
        pregnancyCategory: 'B',
        monitoring: ['Renal function', 'B12 levels', 'Lactic acid']
      },
      {
        id: 'lisinopril',
        name: 'Lisinopril',
        genericName: 'Lisinopril',
        category: 'ACE Inhibitor',
        dosageForms: ['Tablet'],
        commonDosages: ['5mg', '10mg', '20mg', '40mg'],
        contraindications: ['Pregnancy', 'Bilateral renal artery stenosis', 'Angioedema history'],
        sideEffects: ['Dry cough', 'Hyperkalemia', 'Angioedema', 'Hypotension'],
        interactions: ['Potassium supplements', 'NSAIDs', 'Lithium'],
        pregnancyCategory: 'D',
        monitoring: ['Renal function', 'Potassium', 'Blood pressure']
      },
      {
        id: 'atorvastatin',
        name: 'Atorvastatin',
        genericName: 'Atorvastatin Calcium',
        category: 'Statin',
        dosageForms: ['Tablet'],
        commonDosages: ['10mg', '20mg', '40mg', '80mg'],
        contraindications: ['Active liver disease', 'Pregnancy', 'Lactation'],
        sideEffects: ['Myopathy', 'Hepatotoxicity', 'GI upset', 'Memory problems'],
        interactions: ['Warfarin', 'Grapefruit juice', 'Cyclosporine'],
        pregnancyCategory: 'X',
        monitoring: ['Liver enzymes', 'CK levels', 'Lipid panel']
      },
      {
        id: 'warfarin',
        name: 'Warfarin',
        genericName: 'Warfarin Sodium',
        category: 'Anticoagulant',
        dosageForms: ['Tablet'],
        commonDosages: ['1mg', '2mg', '2.5mg', '3mg', '4mg', '5mg', '6mg', '7.5mg', '10mg'],
        contraindications: ['Active bleeding', 'Pregnancy', 'Severe liver disease'],
        sideEffects: ['Bleeding', 'Skin necrosis', 'Purple toe syndrome'],
        interactions: ['Aspirin', 'NSAIDs', 'Antibiotics', 'Green leafy vegetables'],
        pregnancyCategory: 'X',
        monitoring: ['INR', 'Hemoglobin', 'Signs of bleeding']
      }
    ];
  }

  private getDrugInteractions(): any[] {
    return [
      {
        drug1: 'aspirin',
        drug2: 'warfarin',
        severity: 'major',
        description: 'Increased bleeding risk',
        recommendation: 'Monitor INR closely, consider PPI for GI protection'
      },
      {
        drug1: 'metformin',
        drug2: 'contrast_media',
        severity: 'major',
        description: 'Risk of lactic acidosis',
        recommendation: 'Hold metformin 48 hours before and after contrast'
      }
    ];
  }
}
