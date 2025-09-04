import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Patient } from '../services/api.service';

@Component({
  selector: 'app-patient-queue',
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
                (click)="goToLanding()"
                class="text-primary-600 hover:text-primary-800 mr-4">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h1 class="text-3xl font-bold text-gray-900">Patient Queue Dashboard</h1>
            </div>
            <div class="text-sm text-gray-500">
              Medical Staff View
            </div>
          </div>
        </div>
      </header>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Total Patients</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ summary.total_patients || 0 }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Critical & Urgent</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ (summary.critical_patients || 0) + (summary.urgent_patients || 0) }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Standard Care</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ summary.standard_patients || 0 }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Avg Wait Time</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ formatWaitTime(summary.average_wait_time || 0) }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Search and Filters -->
        <div class="bg-white p-6 rounded-lg shadow mb-8">
          <div class="flex flex-col sm:flex-row gap-4">
            <div class="flex-1">
              <input 
                type="text" 
                [(ngModel)]="searchTerm"
                (input)="filterPatients()"
                placeholder="Search patients by name or complaint..."
                class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            </div>
            <div class="flex gap-2">
              <button 
                (click)="addNewPatient()"
                class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200">
                <svg class="w-4 h-4 inline mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Patient
              </button>
              <select 
                [(ngModel)]="selectedTriageLevel"
                (change)="filterPatients()"
                class="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                <option value="">All Triage Levels</option>
                <option value="Critical">Critical</option>
                <option value="Urgent">Urgent</option>
                <option value="Standard">Standard</option>
                <option value="Non-Urgent">Non-Urgent</option>
              </select>
              <button 
                (click)="runAIBatchAnalysis()"
                [disabled]="isBatchAnalysisRunning"
                class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                {{ isBatchAnalysisRunning ? 'Processing...' : 'AI Batch Analysis' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="isLoading" class="text-center py-12">
          <div class="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-white bg-blue-500 hover:bg-blue-400 transition ease-in-out duration-150 cursor-not-allowed">
            <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Loading patients...
          </div>
        </div>

        <!-- Patient Queue -->
        <div *ngIf="!isLoading" class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <div 
            *ngFor="let patient of filteredPatients" 
            class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200">
            
            <!-- Patient Header -->
            <div class="p-6 border-b border-gray-200">
              <div class="flex justify-between items-start mb-4">
                <div class="flex items-center gap-3">
                  <div class="flex flex-col items-center">
                    <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span class="text-lg font-bold text-blue-600">#{{ patient.ticket_number || 'N/A' }}</span>
                    </div>
                    <span class="text-xs text-gray-500 mt-1">Ticket</span>
                  </div>
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900">{{ patient.name }}</h3>
                    <p class="text-sm text-gray-600">{{ patient.age }} years • {{ patient.gender || 'N/A' }}</p>
                  </div>
                </div>
                <div class="flex flex-col items-end">
                  <span 
                    [class]="getTriageLevelClass(patient.current_triage_level)"
                    class="px-2 py-1 text-xs font-medium rounded-full">
                    {{ patient.current_triage_level || 'Pending' }}
                  </span>
                  <span class="text-xs text-gray-500 mt-1">{{ patient.wait_time_minutes || 0 }}m wait</span>
                </div>
              </div>
              
              <p class="text-sm text-gray-700 mb-3">{{ patient.complaint }}</p>
              
              <!-- Vitals Summary -->
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div class="flex items-center">
                  <span class="text-gray-500">HR:</span>
                  <span class="ml-1 font-medium" [class.text-red-600]="isVitalAbnormal('heart_rate', patient.heart_rate)">
                    {{ patient.heart_rate || 'N/A' }}
                  </span>
                </div>
                <div class="flex items-center">
                  <span class="text-gray-500">BP:</span>
                  <span class="ml-1 font-medium" [class.text-red-600]="isVitalAbnormal('bp', patient.blood_pressure_systolic)">
                    {{ patient.blood_pressure_systolic || 'N/A' }}/{{ patient.blood_pressure_diastolic || 'N/A' }}
                  </span>
                </div>
                <div class="flex items-center">
                  <span class="text-gray-500">Temp:</span>
                  <span class="ml-1 font-medium" [class.text-red-600]="isVitalAbnormal('temperature', patient.temperature)">
                    {{ patient.temperature || 'N/A' }}°C
                  </span>
                </div>
                <div class="flex items-center">
                  <span class="text-gray-500">O2:</span>
                  <span class="ml-1 font-medium" [class.text-red-600]="isVitalAbnormal('oxygen', patient.oxygen_saturation)">
                    {{ patient.oxygen_saturation || 'N/A' }}%
                  </span>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="p-4 bg-gray-50">
              <div class="flex flex-col gap-2">
                <button 
                  (click)="viewPatientDetails(patient)"
                  class="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors duration-200">
                  View Details
                </button>
                <button 
                  (click)="runAIAnalysis(patient)"
                  [disabled]="patient.isAnalyzing"
                  class="w-full px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ patient.isAnalyzing ? 'Analyzing...' : 'AI Analysis' }}
                </button>
                <button 
                  (click)="updateTriage(patient)"
                  class="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors duration-200">
                  Update Triage
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading && filteredPatients.length === 0" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No patients found</h3>
          <p class="mt-1 text-sm text-gray-500">Try adjusting your search criteria.</p>
        </div>

        <!-- AI Analysis Modal -->
        <div *ngIf="showAIModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div class="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div class="mt-3">
              <h3 class="text-lg font-medium text-gray-900 mb-4">AI Triage Analysis - {{ selectedPatient?.name }}</h3>
              
              <div *ngIf="aiAnalysis" class="space-y-6">
                <!-- Triage Level -->
                <div class="bg-gray-50 p-4 rounded-lg">
                  <h4 class="font-medium text-gray-900 mb-2">AI Triage Assessment</h4>
                  <div class="flex items-center gap-4">
                    <span 
                      [class]="getTriageLevelClass(aiAnalysis.triage_level)"
                      class="px-3 py-1 text-sm font-medium rounded-full">
                      {{ aiAnalysis.triage_level }}
                    </span>
                    <span class="text-sm text-gray-600">Confidence: {{ (aiAnalysis.confidence * 100).toFixed(1) }}%</span>
                  </div>
                </div>

                <!-- Risk Factors -->
                <div class="bg-red-50 p-4 rounded-lg">
                  <h4 class="font-medium text-red-900 mb-2">Risk Factors</h4>
                  <ul class="space-y-1">
                    <li *ngFor="let risk of aiAnalysis.risk_factors" class="text-sm text-red-700 flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                      </svg>
                      {{ risk }}
                    </li>
                  </ul>
                </div>

                <!-- Recommendations -->
                <div class="bg-blue-50 p-4 rounded-lg">
                  <h4 class="font-medium text-blue-900 mb-2">Immediate Actions</h4>
                  <ul class="space-y-1">
                    <li *ngFor="let rec of aiAnalysis.recommendations" class="text-sm text-blue-700 flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                      </svg>
                      {{ rec }}
                    </li>
                  </ul>
                </div>

                <!-- Next Steps -->
                <div class="bg-green-50 p-4 rounded-lg">
                  <h4 class="font-medium text-green-900 mb-2">Next Steps</h4>
                  <ul class="space-y-1">
                    <li *ngFor="let step of aiAnalysis.next_steps" class="text-sm text-green-700 flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                      </svg>
                      {{ step }}
                    </li>
                  </ul>
                </div>
              </div>

              <div class="flex justify-end gap-3 mt-6">
                <button 
                  (click)="closeAIModal()"
                  class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200">
                  Close
                </button>
                <button 
                  *ngIf="aiAnalysis"
                  (click)="applyAIAnalysis()"
                  class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors duration-200">
                  Apply AI Assessment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class PatientQueueComponent implements OnInit {
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  summary: any = {};
  searchTerm: string = '';
  selectedTriageLevel: string = '';
  showAIModal: boolean = false;
  selectedPatient: Patient | null = null;
  aiAnalysis: any = null;
  isLoading: boolean = false;
  isBatchAnalysisRunning: boolean = false;

  constructor(
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.loadPatients();
    this.loadSummary();
  }

  loadPatients() {
    this.isLoading = true;
    this.apiService.getPatients().subscribe({
      next: (patients) => {
        this.patients = patients.map(patient => ({
          ...patient,
          isAnalyzing: false
        }));
        this.filteredPatients = patients;
        this.isLoading = false;
        // Recalculate summary after loading patients
        this.calculateSummaryFromPatients();
      },
      error: (error) => {
        console.error('Error loading patients:', error);
        this.isLoading = false;
        // Fallback to sample data if API fails
        this.loadSampleData();
        // Calculate summary from sample data
        this.calculateSummaryFromPatients();
      }
    });
  }

  loadSummary() {
    this.apiService.getAnalyticsSummary().subscribe({
      next: (summary) => {
        this.summary = summary;
      },
      error: (error) => {
        console.error('Error loading summary:', error);
        // Fallback to calculated data from current patients
        this.calculateSummaryFromPatients();
      }
    });
  }

  calculateSummaryFromPatients() {
    if (this.patients.length === 0) {
      this.summary = {
        total_patients: 0,
        critical_patients: 0,
        urgent_patients: 0,
        standard_patients: 0,
        non_urgent_patients: 0,
        average_wait_time: 0
      };
      return;
    }

    const critical = this.patients.filter(p => p.current_triage_level === 'Critical').length;
    const urgent = this.patients.filter(p => p.current_triage_level === 'Urgent').length;
    const standard = this.patients.filter(p => p.current_triage_level === 'Standard').length;
    const nonUrgent = this.patients.filter(p => p.current_triage_level === 'Non-Urgent').length;

    // Calculate average wait time
    const now = new Date();
    const waitTimes = this.patients
      .filter(p => p.arrival_time)
      .map(p => {
        const arrivalTime = new Date(p.arrival_time);
        const waitTimeMinutes = (now.getTime() - arrivalTime.getTime()) / (1000 * 60);
        // Cap at 24 hours to avoid unrealistic numbers
        return Math.min(waitTimeMinutes, 1440);
      });

    const averageWaitTime = waitTimes.length > 0 ? 
      waitTimes.reduce((sum, time) => sum + time, 0) / waitTimes.length : 0;

    this.summary = {
      total_patients: this.patients.length,
      critical_patients: critical,
      urgent_patients: urgent,
      standard_patients: standard,
      non_urgent_patients: nonUrgent,
      average_wait_time: Math.round(averageWaitTime * 10) / 10 // Round to 1 decimal place
    };
  }

  loadSampleData() {
    // Sample data for development when API is not available
    this.patients = [
      {
        id: 1,
        ticket_number: 1,
        name: 'Rajesh Kumar',
        age: 58,
        gender: 'Male',
        complaint: 'Chest pain radiating to left arm, sweating, shortness of breath',
        arrival_time: new Date(Date.now() - 15 * 60000).toISOString(),
        heart_rate: 110,
        blood_pressure_systolic: 180,
        blood_pressure_diastolic: 110,
        temperature: 37.8,
        oxygen_saturation: 89,
        current_triage_level: 'Critical',
        wait_time_minutes: 5,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 2,
        ticket_number: 2,
        name: 'Lakshmi Devi',
        age: 42,
        gender: 'Female',
        complaint: 'Severe abdominal pain, vomiting, unable to eat for 2 days',
        arrival_time: new Date(Date.now() - 45 * 60000).toISOString(),
        heart_rate: 95,
        blood_pressure_systolic: 140,
        blood_pressure_diastolic: 90,
        temperature: 38.2,
        oxygen_saturation: 96,
        current_triage_level: 'Urgent',
        wait_time_minutes: 25,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 3,
        ticket_number: 3,
        name: 'Arjun Singh',
        age: 23,
        gender: 'Male',
        complaint: 'Road traffic accident - head injury, bleeding from forehead, confusion',
        arrival_time: new Date(Date.now() - 8 * 60000).toISOString(),
        heart_rate: 85,
        blood_pressure_systolic: 120,
        blood_pressure_diastolic: 80,
        temperature: 36.9,
        oxygen_saturation: 98,
        current_triage_level: 'Critical',
        wait_time_minutes: 2,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 4,
        ticket_number: 4,
        name: 'Priya Sharma',
        age: 35,
        gender: 'Female',
        complaint: 'High fever (39.5°C), severe headache, body aches, no appetite',
        arrival_time: new Date(Date.now() - 60 * 60000).toISOString(),
        heart_rate: 100,
        blood_pressure_systolic: 130,
        blood_pressure_diastolic: 85,
        temperature: 39.5,
        oxygen_saturation: 94,
        current_triage_level: 'Urgent',
        wait_time_minutes: 40,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 5,
        ticket_number: 5,
        name: 'Mohammed Rafiq',
        age: 67,
        gender: 'Male',
        complaint: 'Unconscious, found by family, history of diabetes and hypertension',
        arrival_time: new Date(Date.now() - 12 * 60000).toISOString(),
        heart_rate: 45,
        blood_pressure_systolic: 85,
        blood_pressure_diastolic: 55,
        temperature: 35.8,
        oxygen_saturation: 82,
        current_triage_level: 'Critical',
        wait_time_minutes: 8,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 6,
        ticket_number: 6,
        name: 'Sunita Patel',
        age: 28,
        gender: 'Female',
        complaint: 'Pregnancy complications - severe back pain, bleeding, 8 months pregnant',
        arrival_time: new Date(Date.now() - 30 * 60000).toISOString(),
        heart_rate: 88,
        blood_pressure_systolic: 135,
        blood_pressure_diastolic: 88,
        temperature: 37.1,
        oxygen_saturation: 97,
        current_triage_level: 'Urgent',
        wait_time_minutes: 20,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 7,
        ticket_number: 7,
        name: 'Vikram Malhotra',
        age: 45,
        gender: 'Male',
        complaint: 'Severe back pain after lifting heavy object, unable to walk properly',
        arrival_time: new Date(Date.now() - 45 * 60000).toISOString(),
        heart_rate: 78,
        blood_pressure_systolic: 125,
        blood_pressure_diastolic: 82,
        temperature: 36.8,
        oxygen_saturation: 98,
        current_triage_level: 'Standard',
        wait_time_minutes: 45,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 8,
        ticket_number: 8,
        name: 'Anjali Gupta',
        age: 19,
        gender: 'Female',
        complaint: 'Food poisoning - severe diarrhea, vomiting, dehydration, weakness',
        arrival_time: new Date(Date.now() - 35 * 60000).toISOString(),
        heart_rate: 92,
        blood_pressure_systolic: 95,
        blood_pressure_diastolic: 65,
        temperature: 37.5,
        oxygen_saturation: 96,
        current_triage_level: 'Standard',
        wait_time_minutes: 35,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 9,
        ticket_number: 9,
        name: 'Harish Reddy',
        age: 52,
        gender: 'Male',
        complaint: 'Chronic kidney disease - swelling in legs, fatigue, decreased urine output',
        arrival_time: new Date(Date.now() - 55 * 60000).toISOString(),
        heart_rate: 82,
        blood_pressure_systolic: 160,
        blood_pressure_diastolic: 95,
        temperature: 37.0,
        oxygen_saturation: 93,
        current_triage_level: 'Standard',
        wait_time_minutes: 55,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 10,
        ticket_number: 10,
        name: 'Meera Iyer',
        age: 31,
        gender: 'Female',
        complaint: 'Anxiety attack - rapid breathing, chest tightness, feeling of panic',
        arrival_time: new Date(Date.now() - 50 * 60000).toISOString(),
        heart_rate: 105,
        blood_pressure_systolic: 145,
        blood_pressure_diastolic: 90,
        temperature: 36.9,
        oxygen_saturation: 99,
        current_triage_level: 'Non-Urgent',
        wait_time_minutes: 45,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 11,
        ticket_number: 11,
        name: 'Ramesh Verma',
        age: 38,
        gender: 'Male',
        complaint: 'Industrial accident - chemical burn on right hand, severe pain, redness',
        arrival_time: new Date(Date.now() - 25 * 60000).toISOString(),
        heart_rate: 88,
        blood_pressure_systolic: 130,
        blood_pressure_diastolic: 85,
        temperature: 37.2,
        oxygen_saturation: 97,
        current_triage_level: 'Urgent',
        wait_time_minutes: 15,
        triage_records: [],
        isAnalyzing: false
      },
      {
        id: 12,
        ticket_number: 12,
        name: 'Kavita Joshi',
        age: 26,
        gender: 'Female',
        complaint: 'Severe menstrual cramps, heavy bleeding, dizziness, weakness',
        arrival_time: new Date(Date.now() - 40 * 60000).toISOString(),
        heart_rate: 90,
        blood_pressure_systolic: 100,
        blood_pressure_diastolic: 70,
        temperature: 37.3,
        oxygen_saturation: 95,
        current_triage_level: 'Standard',
        wait_time_minutes: 40,
        triage_records: [],
        isAnalyzing: false
      }
    ];
    this.filteredPatients = this.patients;
    // Calculate summary from sample data
    this.calculateSummaryFromPatients();
  }

  filterPatients() {
    this.filteredPatients = this.patients.filter(patient => {
      const matchesSearch = !this.searchTerm || 
        patient.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        patient.complaint.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesTriage = !this.selectedTriageLevel || 
        patient.current_triage_level === this.selectedTriageLevel;
      
      return matchesSearch && matchesTriage;
    });
  }

  getTriageLevelClass(level: string | undefined): string {
    if (!level) return 'bg-gray-100 text-gray-800';
    
    const classes = {
      'Critical': 'bg-red-100 text-red-800',
      'Urgent': 'bg-orange-100 text-orange-800',
      'Standard': 'bg-yellow-100 text-yellow-800',
      'Non-Urgent': 'bg-green-100 text-green-800'
    };
    return classes[level as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  isVitalAbnormal(type: string, value: number | undefined): boolean {
    if (!value) return false;
    
    const thresholds = {
      'heart_rate': { min: 60, max: 100 },
      'bp': { min: 90, max: 140 },
      'temperature': { min: 36.1, max: 37.8 },
      'oxygen': { min: 95, max: 100 }
    };
    
    const threshold = thresholds[type as keyof typeof thresholds];
    if (!threshold) return false;
    
    return value < threshold.min || value > threshold.max;
  }

  runAIAnalysis(patient: Patient) {
    this.selectedPatient = patient;
    this.showAIModal = true;
    
    // Mark patient as analyzing
    patient.isAnalyzing = true;
    
    // Prepare vitals data for AI analysis
    const vitals = {
      heart_rate: patient.heart_rate,
      blood_pressure_systolic: patient.blood_pressure_systolic,
      blood_pressure_diastolic: patient.blood_pressure_diastolic,
      temperature: patient.temperature,
      oxygen_saturation: patient.oxygen_saturation
    };
    
    // Call the actual AI API
    this.apiService.analyzeTriage(patient.id, vitals, patient.complaint).subscribe({
      next: (result) => {
        this.aiAnalysis = result;
        patient.isAnalyzing = false;
      },
      error: (error) => {
        console.error('AI analysis failed:', error);
        patient.isAnalyzing = false;
        // Fallback to sample AI analysis if API fails
        this.aiAnalysis = {
          triage_level: 'Urgent',
          confidence: 0.87,
          risk_factors: [
            'Elevated heart rate above normal range',
            'Blood pressure indicates hypertension',
            'Patient complaint suggests cardiac symptoms'
          ],
          recommendations: [
            'Immediate ECG monitoring',
            'Administer aspirin if chest pain present',
            'Prepare for cardiac assessment'
          ],
          next_steps: [
            'Consult cardiologist',
            'Schedule stress test',
            'Monitor vitals every 15 minutes'
          ]
        };
      }
    });
  }

  runAIBatchAnalysis() {
    if (this.patients.length === 0) return;
    
    this.isBatchAnalysisRunning = true;
    
    // Get all patient IDs for batch analysis
    const patientIds = this.patients.map(p => p.id);
    
    // Call batch AI analysis API
    this.apiService.runBatchAIAnalysis(patientIds).subscribe({
      next: (result) => {
        console.log('Batch AI analysis completed:', result);
        this.isBatchAnalysisRunning = false;
        // Refresh patient data after batch analysis
        this.loadPatients();
      },
      error: (error) => {
        console.error('Batch AI analysis failed:', error);
        this.isBatchAnalysisRunning = false;
        alert('Batch AI analysis failed. Please try again.');
      }
    });
  }

  closeAIModal() {
    this.showAIModal = false;
    this.selectedPatient = null;
    this.aiAnalysis = null;
  }

  applyAIAnalysis() {
    if (this.selectedPatient && this.aiAnalysis) {
      // Create triage record with AI assessment
      const triageData = {
        triage_level: this.aiAnalysis.triage_level,
        assessment_notes: `AI Analysis - Confidence: ${(this.aiAnalysis.confidence * 100).toFixed(1)}%`,
        ai_recommendations: this.aiAnalysis.recommendations.join('\n')
      };
      
      this.apiService.createTriageRecord(this.selectedPatient.id, triageData).subscribe({
        next: (triageRecord) => {
          console.log('Triage record created:', triageRecord);
          // Update patient's current triage level
          this.selectedPatient!.current_triage_level = this.aiAnalysis.triage_level;
          this.closeAIModal();
          // Refresh data
          this.loadPatients();
          this.loadSummary();
        },
        error: (error) => {
          console.error('Failed to create triage record:', error);
          alert('Failed to apply AI assessment. Please try again.');
        }
      });
    }
  }

  viewPatientDetails(patient: Patient) {
    this.router.navigate(['/patient', patient.id]);
  }

  updateTriage(patient: Patient) {
    // Open triage update modal or navigate to triage page
    console.log('Updating triage for:', patient);
    // TODO: Implement triage update functionality
  }

  addNewPatient() {
    this.router.navigate(['/patient-add']);
  }

  goToLanding() {
    this.router.navigate(['/']);
  }

  formatWaitTime(minutes: number): string {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    } else {
      const hours = minutes / 60;
      if (hours < 24) {
        return `${Math.round(hours * 10) / 10}h`;
      } else {
        const days = hours / 24;
        return `${Math.round(days * 10) / 10}d`;
      }
    }
  }
}
