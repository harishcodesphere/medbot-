import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService, Patient } from '../services/api.service';
import { MedicalService, RiskAssessment, RiskFactor, Drug, Prescription } from '../services/medical.service';

@Component({
  selector: 'app-patient-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-6">
            <div class="flex items-center">
              <button 
                (click)="goBack()"
                class="text-primary-600 hover:text-primary-800 mr-4">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h1 class="text-3xl font-bold text-gray-900">Patient Details</h1>
            </div>
            <div class="text-sm text-gray-500">
              {{ patient?.name }} - {{ patient?.current_triage_level || 'Pending' }}
            </div>
          </div>
        </div>
      </header>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left Column - Patient Info & Vitals -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Patient Information -->
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">Patient Information</h2>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Ticket Number</label>
                  <p class="mt-1 text-sm text-gray-900 font-semibold">#{{ patient?.ticket_number || 'N/A' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Name</label>
                  <p class="mt-1 text-sm text-gray-900">{{ patient?.name }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Age</label>
                  <p class="mt-1 text-sm text-gray-900">{{ patient?.age }} years</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Gender</label>
                  <p class="mt-1 text-sm text-gray-900">{{ patient?.gender || 'N/A' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Arrival Time</label>
                  <p class="mt-1 text-sm text-gray-900">{{ formatTime(patient?.arrival_time) }}</p>
                </div>
              </div>
              <div class="mt-4">
                <label class="block text-sm font-medium text-gray-700">Chief Complaint</label>
                <p class="mt-1 text-sm text-gray-900">{{ patient?.complaint }}</p>
              </div>
            </div>

            <!-- Vital Signs -->
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">Vital Signs</h2>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="text-center p-4 rounded-lg" [class]="getVitalClass('heart_rate', patient?.heart_rate)">
                  <div class="text-2xl font-bold">{{ patient?.heart_rate || 'N/A' }}</div>
                  <div class="text-sm text-gray-600">Heart Rate (bpm)</div>
                </div>
                <div class="text-center p-4 rounded-lg" [class]="getVitalClass('bp', patient?.blood_pressure_systolic)">
                  <div class="text-2xl font-bold">{{ patient?.blood_pressure_systolic || 'N/A' }}/{{ patient?.blood_pressure_diastolic || 'N/A' }}</div>
                  <div class="text-sm text-gray-600">Blood Pressure (mmHg)</div>
                </div>
                <div class="text-center p-4 rounded-lg" [class]="getVitalClass('temperature', patient?.temperature)">
                  <div class="text-2xl font-bold">{{ patient?.temperature || 'N/A' }}°C</div>
                  <div class="text-sm text-gray-600">Temperature</div>
                </div>
                <div class="text-center p-4 rounded-lg" [class]="getVitalClass('oxygen', patient?.oxygen_saturation)">
                  <div class="text-2xl font-bold">{{ patient?.oxygen_saturation || 'N/A' }}%</div>
                  <div class="text-sm text-gray-600">O2 Saturation</div>
                </div>
              </div>
            </div>

            <!-- Risk Assessment -->
            <div class="bg-white rounded-lg shadow p-6" *ngIf="riskAssessment">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-semibold text-gray-900">Clinical Risk Assessment</h2>
                <div class="flex items-center">
                  <span class="text-sm text-gray-600 mr-2">Risk Score:</span>
                  <span class="px-3 py-1 rounded-full text-sm font-semibold" 
                        [class]="getRiskScoreClass(riskAssessment.overallRisk)">
                    {{ riskAssessment.riskScore }} - {{ riskAssessment.overallRisk.toUpperCase() }}
                  </span>
                </div>
              </div>
              
              <!-- Risk Factors by Category -->
              <div class="space-y-4">
                <div *ngFor="let category of getRiskCategories()" class="border border-gray-200 rounded-lg p-4">
                  <h3 class="font-semibold text-gray-900 mb-3 capitalize">{{ category }} Risk Factors</h3>
                  <div class="space-y-2">
                    <div *ngFor="let factor of getRiskFactorsByCategory(category)" 
                         class="p-3 rounded-lg border-l-4"
                         [class]="getRiskFactorClass(factor.severity)">
                      <div class="flex justify-between items-start">
                        <div class="flex-1">
                          <h4 class="font-medium text-sm">{{ factor.name }}</h4>
                          <p class="text-xs text-gray-600 mt-1">{{ factor.description }}</p>
                          <p class="text-xs text-blue-600 mt-1"><strong>Evidence:</strong> {{ factor.evidence }}</p>
                          <p class="text-xs text-green-600 mt-1"><strong>Recommendation:</strong> {{ factor.recommendation }}</p>
                        </div>
                        <span class="px-2 py-1 rounded text-xs font-semibold ml-2"
                              [class]="getSeverityClass(factor.severity)">
                          {{ factor.severity.toUpperCase() }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Clinical Recommendations -->
              <div class="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 class="font-semibold text-blue-900 mb-2">Clinical Recommendations</h3>
                <ul class="space-y-1">
                  <li *ngFor="let recommendation of riskAssessment.recommendations" 
                      class="text-sm text-blue-800 flex items-start">
                    <svg class="w-4 h-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                    </svg>
                    {{ recommendation }}
                  </li>
                </ul>
                </div>
                
              <!-- Clinical Guidelines -->
              <div class="mt-4 p-4 bg-gray-50 rounded-lg">
                <h3 class="font-semibold text-gray-900 mb-2">Relevant Clinical Guidelines</h3>
                <ul class="space-y-1">
                  <li *ngFor="let guideline of riskAssessment.clinicalGuidelines" 
                      class="text-sm text-gray-700 flex items-start">
                    <svg class="w-4 h-4 text-gray-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    {{ guideline }}
                  </li>
                </ul>
                  </div>
              
              <!-- Next Review Time -->
              <div class="mt-4 p-3 bg-yellow-50 rounded-lg">
                <div class="flex items-center">
                  <svg class="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"></path>
                  </svg>
                  <span class="text-sm font-medium text-yellow-800">
                    Next Review: {{ formatTime(riskAssessment.nextReviewTime.toISOString()) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Prescription Management -->
            <div class="bg-white rounded-lg shadow p-6">
              <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-semibold text-gray-900">Prescriptions</h2>
                <button 
                  (click)="addPrescription()"
                  class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors duration-200">
                  Add Prescription
                </button>
              </div>
              
              <div class="space-y-4">
                <div *ngFor="let prescription of prescriptions" class="border border-gray-200 rounded-lg p-4">
                  <div class="flex justify-between items-start">
                    <div class="flex-1">
                      <div class="flex items-center gap-2 mb-2">
                        <h3 class="font-medium text-gray-900">{{ prescription.drug.name }}</h3>
                        <span class="px-2 py-1 text-xs font-semibold rounded-full"
                              [class]="getPrescriptionStatusClass(prescription.status)">
                          {{ prescription.status }}
                        </span>
                      </div>
                      <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span class="font-medium text-gray-700">Dosage:</span> {{ prescription.dosage }}
                        </div>
                        <div>
                          <span class="font-medium text-gray-700">Frequency:</span> {{ prescription.frequency }}
                        </div>
                        <div>
                          <span class="font-medium text-gray-700">Duration:</span> {{ prescription.duration }}
                        </div>
                        <div>
                          <span class="font-medium text-gray-700">Category:</span> {{ prescription.drug.category }}
                        </div>
                      </div>
                      <div *ngIf="prescription.instructions" class="mt-2">
                        <span class="font-medium text-gray-700 text-sm">Instructions:</span>
                        <p class="text-sm text-gray-600 mt-1">{{ prescription.instructions }}</p>
                      </div>
                      <div class="mt-2 text-xs text-gray-500">
                        Prescribed: {{ formatTime(prescription.startDate.toISOString()) }} by {{ prescription.prescribedBy }}
                      </div>
                      
                      <!-- Monitoring Requirements -->
                      <div *ngIf="prescription.monitoringRequired.length > 0" class="mt-3 p-2 bg-blue-50 rounded">
                        <div class="text-xs font-medium text-blue-800">📊 Monitoring Required:</div>
                        <ul class="text-xs text-blue-700 mt-1">
                          <li *ngFor="let monitor of prescription.monitoringRequired">• {{ monitor }}</li>
                        </ul>
                      </div>
                      
                      <!-- Contraindications -->
                      <div *ngIf="prescription.contraindications.length > 0" class="mt-2 p-2 bg-red-50 rounded">
                        <div class="text-xs font-medium text-red-800">⚠️ Contraindications:</div>
                        <ul class="text-xs text-red-700 mt-1">
                          <li *ngFor="let contraindication of prescription.contraindications">• {{ contraindication }}</li>
                        </ul>
                      </div>
                    </div>
                    <div class="flex gap-2 ml-4">
                      <button 
                        (click)="editPrescription(prescription)"
                        class="text-blue-600 hover:text-blue-800 text-sm">
                        Edit
                      </button>
                      <button 
                        (click)="discontinuePrescription(prescription)"
                        class="text-red-600 hover:text-red-800 text-sm">
                        Discontinue
                      </button>
                    </div>
                  </div>
                </div>
                
                <div *ngIf="prescriptions.length === 0" class="text-center py-8 text-gray-500">
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p class="mt-2 text-sm">No prescriptions yet</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column - AI Analysis & Actions -->
          <div class="space-y-6">
            <!-- AI Triage Analysis -->
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">AI Triage Analysis</h2>
              <div class="space-y-4">
                <div class="text-center p-4 bg-purple-50 rounded-lg">
                  <div class="text-2xl font-bold text-purple-600">{{ aiAnalysis?.triage_level || 'Pending' }}</div>
                  <div class="text-sm text-purple-600">AI Recommended Level</div>
                  <div class="text-xs text-purple-500 mt-1">Confidence: {{ (aiAnalysis?.confidence * 100 || 0).toFixed(1) }}%</div>
                </div>
                
                <button 
                  (click)="runAIAnalysis()"
                  class="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200">
                  Run AI Analysis
                </button>
                
                <button 
                  (click)="validateTriageDecision()"
                  class="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors duration-200">
                  Validate Triage Decision
                </button>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div class="space-y-3">
                <button 
                  (click)="updateTriage()"
                  class="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200">
                  Update Triage Level
                </button>
                <button 
                  (click)="addAssessmentNotes()"
                  class="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200">
                  Add Assessment Notes
                </button>
                <button 
                  (click)="scheduleFollowUp()"
                  class="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200">
                  Schedule Follow-up
                </button>
                <button 
                  (click)="dischargePatient()"
                  class="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200">
                  Discharge Patient
                </button>
              </div>
            </div>

            <!-- AI Insights -->
            <div class="bg-white rounded-lg shadow p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">AI Insights</h2>
              <div class="space-y-3">
                <div *ngFor="let insight of aiInsights" class="p-3 bg-blue-50 rounded-lg">
                  <p class="text-sm text-blue-700">{{ insight }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Add/Edit Prescription Modal -->
      <div *ngIf="showPrescriptionModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">{{ editingPrescription ? 'Edit' : 'Add' }} Prescription</h3>
            <form (ngSubmit)="savePrescription()" class="space-y-4">
              
              <!-- Drug Search -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Search Medication</label>
                <div class="relative">
                <input 
                  type="text" 
                    [(ngModel)]="drugSearchQuery" 
                    name="drugSearch"
                    (input)="searchDrugs()"
                    placeholder="Type drug name to search..."
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <div *ngIf="showDrugSearch && availableDrugs.length > 0" 
                       class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    <div *ngFor="let drug of availableDrugs" 
                         (click)="selectDrug(drug)"
                         class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100">
                      <div class="font-medium text-gray-900">{{ drug.name }}</div>
                      <div class="text-sm text-gray-600">{{ drug.genericName }} - {{ drug.category }}</div>
                      <div class="text-xs text-gray-500 mt-1">
                        Common dosages: {{ drug.commonDosages.join(', ') }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Selected Drug Information -->
              <div *ngIf="selectedDrug" class="p-4 bg-blue-50 rounded-lg">
                <h4 class="font-medium text-blue-900 mb-2">{{ selectedDrug.name }}</h4>
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span class="font-medium">Category:</span> {{ selectedDrug.category }}
                  </div>
                  <div>
                    <span class="font-medium">Generic:</span> {{ selectedDrug.genericName }}
                  </div>
                  <div class="col-span-2">
                    <span class="font-medium">Available Forms:</span> {{ selectedDrug.dosageForms.join(', ') }}
                  </div>
                </div>
                
                <!-- Contraindications Warning -->
                <div *ngIf="selectedDrug.contraindications.length > 0" class="mt-3 p-2 bg-red-50 rounded">
                  <div class="text-sm font-medium text-red-800">⚠️ Contraindications:</div>
                  <ul class="text-xs text-red-700 mt-1">
                    <li *ngFor="let contraindication of selectedDrug.contraindications">• {{ contraindication }}</li>
                  </ul>
                </div>
              </div>

              <!-- Prescription Details -->
              <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700">Dosage</label>
                  <select 
                  [(ngModel)]="prescriptionForm.dosage" 
                  name="dosage"
                    class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                    <option value="">Select dosage</option>
                    <option *ngFor="let dosage of selectedDrug?.commonDosages || []" [value]="dosage">{{ dosage }}</option>
                  </select>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700">Frequency</label>
                  <select 
                    [(ngModel)]="prescriptionForm.frequency" 
                    name="frequency"
                  class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                    <option value="">Select frequency</option>
                    <option value="Once daily">Once daily</option>
                    <option value="Twice daily">Twice daily</option>
                    <option value="Three times daily">Three times daily</option>
                    <option value="Four times daily">Four times daily</option>
                    <option value="Every 6 hours">Every 6 hours</option>
                    <option value="Every 8 hours">Every 8 hours</option>
                    <option value="Every 12 hours">Every 12 hours</option>
                    <option value="As needed">As needed</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Duration</label>
                <select 
                  [(ngModel)]="prescriptionForm.duration" 
                  name="duration"
                  class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option value="">Select duration</option>
                  <option value="3 days">3 days</option>
                  <option value="5 days">5 days</option>
                  <option value="7 days">7 days</option>
                  <option value="10 days">10 days</option>
                  <option value="14 days">14 days</option>
                  <option value="30 days">30 days</option>
                  <option value="90 days">90 days</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700">Special Instructions</label>
                <textarea 
                  [(ngModel)]="prescriptionForm.instructions" 
                  name="instructions"
                  rows="3"
                  placeholder="e.g., Take with food, avoid alcohol, monitor blood pressure..."
                  class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"></textarea>
              </div>

              <!-- Drug Interactions Check -->
              <div *ngIf="drugInteractions.length > 0" class="p-4 bg-yellow-50 rounded-lg">
                <h4 class="font-medium text-yellow-800 mb-2">⚠️ Potential Drug Interactions</h4>
                <div *ngFor="let interaction of drugInteractions" class="text-sm text-yellow-700 mb-2">
                  <div class="font-medium">{{ interaction.description }}</div>
                  <div class="text-xs mt-1">{{ interaction.recommendation }}</div>
                </div>
              </div>

              <!-- Monitoring Requirements -->
              <div *ngIf="hasMonitoringRequirements()" class="p-4 bg-green-50 rounded-lg">
                <h4 class="font-medium text-green-800 mb-2">📊 Required Monitoring</h4>
                <ul class="text-sm text-green-700">
                  <li *ngFor="let monitor of selectedDrug?.monitoring || []">• {{ monitor }}</li>
                </ul>
              </div>

              <div class="flex justify-end gap-3">
                <button 
                  type="button"
                  (click)="closePrescriptionModal()"
                  class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200">
                  Cancel
                </button>
                <button 
                  type="submit"
                  [disabled]="!selectedDrug || !prescriptionForm.dosage || !prescriptionForm.frequency"
                  class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed">
                  {{ editingPrescription ? 'Update' : 'Add' }} Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class PatientDetailsComponent implements OnInit {
  patient: Patient | null = null;
  riskAssessment: RiskAssessment | null = null;
  prescriptions: Prescription[] = [];
  availableDrugs: Drug[] = [];
  aiAnalysis: any = null;
  aiInsights: string[] = [];
  showPrescriptionModal: boolean = false;
  editingPrescription: Prescription | null = null;
  prescriptionForm = {
    drugId: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  };
  drugSearchQuery: string = '';
  showDrugSearch: boolean = false;
  selectedDrug: Drug | null = null;
  drugInteractions: any[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private medicalService: MedicalService
  ) {}

  ngOnInit() {
    this.loadPatientData();
    this.loadRiskFactors();
    this.loadPrescriptions();
    this.loadAIAnalysis();
  }

  loadPatientData() {
    // Load patient data from route params
    const patientId = this.route.snapshot.paramMap.get('id');
    if (patientId) {
      this.apiService.getPatient(+patientId).subscribe({
        next: (patient) => {
          this.patient = patient;
        },
        error: (error) => {
          console.error('Error loading patient:', error);
          // Fallback to sample patient data if API fails
          this.patient = {
            id: +patientId,
            name: 'Rajesh Kumar',
            age: 58,
            gender: 'Male',
            complaint: 'Chest pain radiating to left arm, sweating, shortness of breath',
            arrival_time: new Date().toISOString(),
            heart_rate: 110,
            blood_pressure_systolic: 180,
            blood_pressure_diastolic: 110,
            temperature: 37.8,
            oxygen_saturation: 89,
            triage_records: []
          };
        }
      });
    }
  }

  loadRiskFactors() {
    if (this.patient) {
      this.medicalService.assessPatientRisk(this.patient).subscribe({
        next: (assessment) => {
          this.riskAssessment = assessment;
          console.log('Risk Assessment:', assessment);
        },
        error: (error) => {
          console.error('Error loading risk assessment:', error);
        }
      });
    }
  }

  loadPrescriptions() {
    // Load prescriptions from patient data or create sample ones
    // In a real app, this would come from a prescriptions API
    this.prescriptions = [
      {
        id: '1',
        drug: {
          id: 'aspirin',
          name: 'Aspirin',
          genericName: 'Acetylsalicylic Acid',
          category: 'NSAID/Antiplatelet',
          dosageForms: ['Tablet'],
          commonDosages: ['81mg', '325mg'],
          contraindications: ['Active bleeding'],
          sideEffects: ['GI bleeding'],
          interactions: ['Warfarin'],
          pregnancyCategory: 'D',
          monitoring: ['Hemoglobin']
        },
        dosage: '81mg',
        frequency: 'Once daily',
        duration: 'Ongoing',
        instructions: 'Take with food',
        startDate: new Date(),
        prescribedBy: 'Dr. Smith',
        status: 'active',
        monitoringRequired: ['Hemoglobin'],
        contraindications: ['Active bleeding'],
        interactions: []
      },
      {
        id: '2',
        drug: {
          id: 'metoprolol',
          name: 'Metoprolol',
          genericName: 'Metoprolol Succinate',
          category: 'Beta Blocker',
          dosageForms: ['Tablet'],
          commonDosages: ['25mg', '50mg'],
          contraindications: ['Severe bradycardia'],
          sideEffects: ['Fatigue'],
          interactions: ['Digoxin'],
          pregnancyCategory: 'C',
          monitoring: ['Heart rate']
        },
        dosage: '25mg',
        frequency: 'Twice daily',
        duration: '30 days',
        instructions: 'Take with meals',
        startDate: new Date(),
        prescribedBy: 'Dr. Smith',
        status: 'active',
        monitoringRequired: ['Heart rate'],
        contraindications: ['Severe bradycardia'],
        interactions: []
      }
    ];
  }

  loadAIAnalysis() {
    // Load AI analysis from backend or create sample data
    if (this.patient) {
      // Try to get existing AI analysis from triage records
      const latestTriage = this.patient.triage_records?.[0];
      if (latestTriage && latestTriage.ai_recommendations) {
        this.aiAnalysis = {
          triage_level: latestTriage.triage_level,
          confidence: 0.87,
          recommendations: latestTriage.ai_recommendations.split('\n').filter(r => r.trim())
        };
      } else {
        // Sample AI analysis for development
        this.aiAnalysis = {
          triage_level: 'Urgent',
          confidence: 0.87,
          recommendations: [
            'Monitor cardiac markers',
            'Consider ECG monitoring',
            'Assess for chest pain'
          ]
        };
      }
    }

    this.aiInsights = [
      'Patient shows signs of cardiac risk factors',
      'Consider cardiology consultation',
      'Monitor vitals every 15 minutes'
    ];
  }

  getVitalClass(type: string, value: number | undefined): string {
    if (!value) return 'bg-gray-50';
    
    const thresholds = {
      'heart_rate': { min: 60, max: 100 },
      'bp': { min: 90, max: 140 },
      'temperature': { min: 36.1, max: 37.8 },
      'oxygen': { min: 95, max: 100 }
    };
    
    const threshold = thresholds[type as keyof typeof thresholds];
    if (!threshold) return 'bg-gray-50';
    
    if (value < threshold.min || value > threshold.max) {
      return 'bg-red-50 border border-red-200';
    }
    
    return 'bg-green-50 border border-green-200';
  }

  formatTime(timeString: string | undefined): string {
    if (!timeString) return 'N/A';
    const date = new Date(timeString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  runAIAnalysis() {
    if (!this.patient) return;
    
    // Call the actual AI analysis API
    const vitals = {
      heart_rate: this.patient.heart_rate,
      blood_pressure_systolic: this.patient.blood_pressure_systolic,
      blood_pressure_diastolic: this.patient.blood_pressure_diastolic,
      temperature: this.patient.temperature,
      oxygen_saturation: this.patient.oxygen_saturation
    };
    
    this.apiService.analyzeTriage(this.patient.id, vitals, this.patient.complaint).subscribe({
      next: (result) => {
        this.aiAnalysis = result;
        console.log('AI analysis completed:', result);
      },
      error: (error) => {
        console.error('AI analysis failed:', error);
        alert('AI analysis failed. Please try again.');
      }
    });
  }

  validateTriageDecision() {
    if (!this.patient) return;
    
    // Get current triage level from patient data
    const currentTriageLevel = this.patient.current_triage_level || 'Standard';
    
    // Call the triage validation API
    this.apiService.validateTriageDecision(this.patient.id, currentTriageLevel).subscribe({
      next: (result) => {
        console.log('Triage validation completed:', result);
        // Show validation results to user
        if (result.significant_disagreement) {
          alert(`Warning: AI recommendation differs significantly from current triage level.\nAI: ${result.ai_triage_level}\nCurrent: ${result.staff_triage_level}`);
        } else {
          alert(`Triage validation: ${result.agreement ? 'Agreement' : 'Minor disagreement'} with AI recommendation.`);
        }
      },
      error: (error) => {
        console.error('Triage validation failed:', error);
        alert('Triage validation failed. Please try again.');
      }
    });
  }

  addPrescription() {
    this.editingPrescription = null;
    this.prescriptionForm = { drugId: '', dosage: '', frequency: '', duration: '', instructions: '' };
    this.showPrescriptionModal = true;
  }

  editPrescription(prescription: any) {
    this.editingPrescription = prescription;
    this.prescriptionForm = { ...prescription };
    this.showPrescriptionModal = true;
  }

  savePrescription() {
    if (this.selectedDrug && this.prescriptionForm.dosage && this.prescriptionForm.frequency) {
      const prescriptionData = {
        drug: this.selectedDrug,
        dosage: this.prescriptionForm.dosage,
        frequency: this.prescriptionForm.frequency,
        duration: this.prescriptionForm.duration,
        instructions: this.prescriptionForm.instructions
      };

      this.medicalService.createPrescription(prescriptionData).subscribe({
        next: (newPrescription) => {
          if (this.editingPrescription) {
            // Update existing prescription
            const index = this.prescriptions.findIndex(p => p.id === this.editingPrescription!.id);
            if (index !== -1) {
              this.prescriptions[index] = { ...this.editingPrescription, ...newPrescription };
            }
          } else {
            // Add new prescription
            this.prescriptions.push(newPrescription);
          }
          this.closePrescriptionModal();
        },
        error: (error) => {
          console.error('Error saving prescription:', error);
          alert('Error saving prescription. Please try again.');
        }
      });
    }
  }

  discontinuePrescription(prescription: any) {
    const index = this.prescriptions.findIndex(p => p.id === prescription.id);
    if (index !== -1) {
      this.prescriptions.splice(index, 1);
    }
  }

  closePrescriptionModal() {
    this.showPrescriptionModal = false;
    this.editingPrescription = null;
    this.prescriptionForm = { drugId: '', dosage: '', frequency: '', duration: '', instructions: '' };
    this.selectedDrug = null;
    this.drugSearchQuery = '';
    this.showDrugSearch = false;
    this.drugInteractions = [];
  }

  searchDrugs() {
    if (this.drugSearchQuery.length > 2) {
      this.showDrugSearch = true;
      this.medicalService.searchDrugs(this.drugSearchQuery).subscribe({
        next: (drugs) => {
          this.availableDrugs = drugs;
        },
        error: (error) => {
          console.error('Error searching drugs:', error);
        }
      });
    } else {
      this.showDrugSearch = false;
      this.availableDrugs = [];
    }
  }

  //search data drug  

  selectDrug(drug: Drug) {
    this.selectedDrug = drug;
    this.prescriptionForm.drugId = drug.id;
    this.drugSearchQuery = drug.name;
    this.showDrugSearch = false;
    this.checkDrugInteractions();
  }

  checkDrugInteractions() {
    if (this.selectedDrug && this.prescriptions.length > 0) {
      const currentDrugIds = this.prescriptions.map(p => p.drug.id);
      const allDrugIds = [...currentDrugIds, this.selectedDrug.id];
      
      this.medicalService.checkDrugInteractions(allDrugIds).subscribe({
        next: (interactions) => {
          this.drugInteractions = interactions;
        },
        error: (error) => {
          console.error('Error checking drug interactions:', error);
        }
      });
    } else {
      this.drugInteractions = [];
    }
  }

  updateTriage() {
    console.log('Updating triage for patient:', this.patient?.id);
  }

  addAssessmentNotes() {
    console.log('Adding assessment notes for patient:', this.patient?.id);
  }

  // Risk Assessment Helper Methods
  getRiskCategories(): string[] {
    if (!this.riskAssessment) return [];
    const categories = new Set(this.riskAssessment.factors.map(f => f.category));
    return Array.from(categories);
  }

  getRiskFactorsByCategory(category: string): RiskFactor[] {
    if (!this.riskAssessment) return [];
    return this.riskAssessment.factors.filter(f => f.category === category);
  }

  getRiskScoreClass(risk: string): string {
    switch (risk) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getRiskFactorClass(severity: string): string {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-400';
      case 'high': return 'bg-orange-50 border-orange-400';
      case 'medium': return 'bg-yellow-50 border-yellow-400';
      case 'low': return 'bg-green-50 border-green-400';
      default: return 'bg-gray-50 border-gray-400';
    }
  }

  getSeverityClass(severity: string): string {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getPrescriptionStatusClass(status: string): string {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'discontinued': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  hasMonitoringRequirements(): boolean {
    return !!(this.selectedDrug?.monitoring && this.selectedDrug.monitoring.length > 0);
  }

  scheduleFollowUp() {
    console.log('Scheduling follow-up for patient:', this.patient?.id);
  }

  dischargePatient() {
    console.log('Discharging patient:', this.patient?.id);
  }

  goBack() {
    this.router.navigate(['/patient-queue']);
  }
}
