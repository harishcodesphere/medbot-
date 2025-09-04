import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Patient } from '../services/api.service';
import { FileUploadService, UploadedFile } from '../services/file-upload.service';

@Component({
  selector: 'app-patient-add',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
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
              <h1 class="text-3xl font-bold text-gray-900">Add New Patient</h1>
            </div>
            <div class="text-sm text-gray-500">
              Patient Registration
            </div>
          </div>
        </div>
      </header>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form [formGroup]="patientForm" (ngSubmit)="onSubmit()" class="space-y-8">
          
          <!-- Basic Information Section -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <svg class="w-6 h-6 text-blue-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Basic Information
            </h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <!-- Name -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input 
                  type="text" 
                  formControlName="name"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter patient's full name">
                <div *ngIf="patientForm.get('name')?.invalid && patientForm.get('name')?.touched" class="text-red-500 text-sm mt-1">
                  Name is required
                </div>
              </div>

              <!-- Age -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Age *</label>
                <input 
                  type="number" 
                  formControlName="age"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Age in years">
                <div *ngIf="patientForm.get('age')?.invalid && patientForm.get('age')?.touched" class="text-red-500 text-sm mt-1">
                  Valid age is required
                </div>
              </div>

              <!-- Gender -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                <select 
                  formControlName="gender"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <div *ngIf="patientForm.get('gender')?.invalid && patientForm.get('gender')?.touched" class="text-red-500 text-sm mt-1">
                  Gender is required
                </div>
              </div>

              <!-- Phone Number -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                <input 
                  type="tel" 
                  formControlName="phone_number"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+91 98765 43210">
                <div *ngIf="patientForm.get('phone_number')?.invalid && patientForm.get('phone_number')?.touched" class="text-red-500 text-sm mt-1">
                  Valid phone number is required
                </div>
              </div>

              <!-- Emergency Contact -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Emergency Contact</label>
                <input 
                  type="tel" 
                  formControlName="emergency_contact"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Emergency contact number">
              </div>

              <!-- Blood Group -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Blood Group</label>
                <select 
                  formControlName="blood_group"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            <!-- Address -->
            <div class="mt-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <textarea 
                formControlName="address"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter patient's address"></textarea>
            </div>
          </div>

          <!-- Medical Information Section -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <svg class="w-6 h-6 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              Medical Information
            </h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <!-- Chief Complaint -->
              <div class="md:col-span-2 lg:col-span-3">
                <label class="block text-sm font-medium text-gray-700 mb-2">Chief Complaint *</label>
                <textarea 
                  formControlName="complaint"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the main reason for visit..."></textarea>
                <div *ngIf="patientForm.get('complaint')?.invalid && patientForm.get('complaint')?.touched" class="text-red-500 text-sm mt-1">
                  Chief complaint is required
                </div>
              </div>

              <!-- Medical History -->
              <div class="md:col-span-2 lg:col-span-3">
                <label class="block text-sm font-medium text-gray-700 mb-2">Medical History</label>
                <textarea 
                  formControlName="medical_history"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Previous medical conditions, surgeries, allergies..."></textarea>
              </div>

              <!-- Current Medications -->
              <div class="md:col-span-2 lg:col-span-3">
                <label class="block text-sm font-medium text-gray-700 mb-2">Current Medications</label>
                <textarea 
                  formControlName="current_medications"
                  rows="2"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="List current medications and dosages..."></textarea>
              </div>
            </div>
          </div>

          <!-- Vital Signs Section -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <svg class="w-6 h-6 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Vital Signs
            </h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <!-- Heart Rate -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Heart Rate (bpm)</label>
                <input 
                  type="number" 
                  formControlName="heart_rate"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="60-100">
              </div>

              <!-- Blood Pressure -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Systolic BP (mmHg)</label>
                <input 
                  type="number" 
                  formControlName="blood_pressure_systolic"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="90-140">
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Diastolic BP (mmHg)</label>
                <input 
                  type="number" 
                  formControlName="blood_pressure_diastolic"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="60-90">
              </div>

              <!-- Temperature -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Temperature (°C)</label>
                <input 
                  type="number" 
                  formControlName="temperature"
                  step="0.1"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="36.1-37.8">
              </div>

              <!-- Weight -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input 
                  type="number" 
                  formControlName="weight"
                  step="0.1"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="50-150">
              </div>

              <!-- Height -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
                <input 
                  type="number" 
                  formControlName="height"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="150-200">
              </div>

              <!-- Oxygen Saturation -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">O2 Saturation (%)</label>
                <input 
                  type="number" 
                  formControlName="oxygen_saturation"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="95-100">
              </div>

              <!-- Respiratory Rate -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Respiratory Rate</label>
                <input 
                  type="number" 
                  formControlName="respiratory_rate"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="12-20">
              </div>

              <!-- Blood Sugar -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Blood Sugar (mg/dL)</label>
                <input 
                  type="number" 
                  formControlName="blood_sugar"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="70-140">
              </div>

              <!-- Weight -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input 
                  type="number" 
                  formControlName="weight"
                  step="0.1"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Weight in kg">
              </div>
            </div>
          </div>

          <!-- Prescription & Documents Section -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <svg class="w-6 h-6 text-purple-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Prescriptions & Documents
            </h2>
            
            <!-- File Upload Area -->
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <div class="mt-4">
                <label for="file-upload" class="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200">
                  Upload Prescriptions & Documents
                </label>
                <input 
                  id="file-upload" 
                  type="file" 
                  multiple 
                  accept="image/*,.pdf,.doc,.docx"
                  (change)="onFileSelected($event)"
                  class="hidden">
              </div>
              <p class="mt-2 text-sm text-gray-600">
                Upload prescription photos, medical reports, X-rays, or any relevant documents
              </p>
              <p class="text-xs text-gray-500 mt-1">
                Supported formats: JPG, PNG, PDF, DOC (Max 10MB each)
              </p>
            </div>

            <!-- Uploaded Files Preview -->
            <div *ngIf="uploadedFiles.length > 0" class="mt-6">
              <h3 class="text-lg font-medium text-gray-900 mb-4">Uploaded Files:</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div *ngFor="let file of uploadedFiles; let i = index" class="relative border rounded-lg p-4">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center">
                      <svg class="w-8 h-8 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <p class="text-sm font-medium text-gray-900">{{ file.name }}</p>
                        <p class="text-xs text-gray-500">{{ (file.size / 1024 / 1024).toFixed(2) }} MB</p>
                      </div>
                    </div>
                    <button 
                      (click)="removeFile(i)"
                      class="text-red-500 hover:text-red-700">
                      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Assessment Notes Section -->
          <div class="bg-white shadow rounded-lg p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <svg class="w-6 h-6 text-yellow-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Assessment & Notes
            </h2>
            
            <div class="space-y-6">
              <!-- Initial Assessment -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Initial Assessment</label>
                <textarea 
                  formControlName="initial_assessment"
                  rows="4"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Initial medical assessment, observations, and findings..."></textarea>
              </div>

              <!-- Treatment Plan -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Treatment Plan</label>
                <textarea 
                  formControlName="treatment_plan"
                  rows="4"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Proposed treatment plan, medications, and follow-up..."></textarea>
              </div>

              <!-- Special Instructions -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Special Instructions</label>
                <textarea 
                  formControlName="special_instructions"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Any special instructions, precautions, or notes..."></textarea>
              </div>
            </div>
          </div>

          <!-- Submit Buttons -->
          <div class="flex justify-end space-x-4">
            <button 
              type="button"
              (click)="goBack()"
              class="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors duration-200">
              Cancel
            </button>
            <button 
              type="submit"
              [disabled]="isSubmitting || patientForm.invalid"
              class="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="!isSubmitting">Add Patient</span>
              <span *ngIf="isSubmitting" class="flex items-center">
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adding Patient...
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class PatientAddComponent implements OnInit {
  patientForm: FormGroup;
  uploadedFiles: File[] = [];
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private apiService: ApiService,
    private fileUploadService: FileUploadService
  ) {
    this.patientForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      age: ['', [Validators.required, Validators.min(0), Validators.max(150)]],
      gender: ['', Validators.required],
      phone_number: ['', [Validators.required, Validators.pattern(/^[\+]?[1-9][\d]{0,15}$/)]],
      emergency_contact: [''],
      blood_group: [''],
      address: [''],
      complaint: ['', [Validators.required, Validators.minLength(10)]],
      medical_history: [''],
      current_medications: [''],
      heart_rate: [''],
      blood_pressure_systolic: [''],
      blood_pressure_diastolic: [''],
      temperature: [''],
      oxygen_saturation: [''],
      respiratory_rate: [''],
      blood_sugar: [''],
      weight: [''],
      height: [''],
      initial_assessment: [''],
      treatment_plan: [''],
      special_instructions: ['']
    });
  }

  ngOnInit() {
    // Component initialization
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (this.validateFile(file)) {
          this.uploadedFiles.push(file);
        }
      }
    }
  }

  validateFile(file: File): boolean {
    const validation = this.fileUploadService.validateFile(file);
    if (!validation.isValid && validation.error) {
      alert(validation.error);
    }
    return validation.isValid;
  }

  removeFile(index: number) {
    this.uploadedFiles.splice(index, 1);
  }

  async uploadFiles(patientId: number) {
    try {
      const uploadedFilePromises: Promise<UploadedFile>[] = [];
      for (const file of this.uploadedFiles) {
        const uploadPromise = this.fileUploadService.uploadFile(patientId, file).toPromise();
        if (uploadPromise) {
          const result = await uploadPromise;
          if (result) {
            uploadedFilePromises.push(Promise.resolve(result));
          }
        }
      }
      await Promise.all(uploadedFilePromises);
      console.log('All files uploaded for patient:', patientId);
    } catch (error) {
      console.error('Error uploading files:', error);
      throw error;
    }
  }

  async createInitialTriage(patientId: number) {
    const triageData = {
      triage_level: 'Standard', // Default level, can be updated later
      assessment_notes: this.patientForm.get('initial_assessment')?.value || 'Initial assessment completed.',
      ai_recommendations: 'Patient registered. Awaiting AI triage analysis.'
    };

    try {
      await this.apiService.createTriageRecord(patientId, triageData).toPromise();
    } catch (error) {
      console.error('Error creating triage record:', error);
    }
  }

  async onSubmit() {
    if (this.patientForm.valid) {
      this.isSubmitting = true;
      
      try {
        // Prepare patient data - only send fields that the backend PatientCreate schema expects
        const patientData = {
          name: this.patientForm.value.name,
          age: parseInt(this.patientForm.value.age) || 0,
          gender: this.patientForm.value.gender,
          complaint: this.patientForm.value.complaint,
          heart_rate: this.patientForm.value.heart_rate ? parseFloat(this.patientForm.value.heart_rate) : undefined,
          blood_pressure_systolic: this.patientForm.value.blood_pressure_systolic ? parseInt(this.patientForm.value.blood_pressure_systolic) : undefined,
          blood_pressure_diastolic: this.patientForm.value.blood_pressure_diastolic ? parseInt(this.patientForm.value.blood_pressure_diastolic) : undefined,
          temperature: this.patientForm.value.temperature ? parseFloat(this.patientForm.value.temperature) : undefined,
          oxygen_saturation: this.patientForm.value.oxygen_saturation ? parseFloat(this.patientForm.value.oxygen_saturation) : undefined,
          weight: this.patientForm.value.weight ? parseFloat(this.patientForm.value.weight) : undefined,
          height: this.patientForm.value.height ? parseFloat(this.patientForm.value.height) : undefined
        };

        console.log('DEBUG: Sending patient data:', patientData);
        console.log('DEBUG: Data types:', {
          name: typeof patientData.name,
          age: typeof patientData.age,
          gender: typeof patientData.gender,
          complaint: typeof patientData.complaint,
          heart_rate: typeof patientData.heart_rate,
          blood_pressure_systolic: typeof patientData.blood_pressure_systolic,
          blood_pressure_diastolic: typeof patientData.blood_pressure_diastolic,
          temperature: typeof patientData.temperature,
          oxygen_saturation: typeof patientData.oxygen_saturation,
          weight: typeof patientData.weight,
          height: typeof patientData.height
        });

        // Create patient first
        const newPatient = await this.apiService.createPatient(patientData).toPromise();
        
        if (newPatient) {
          // Upload files if any
          if (this.uploadedFiles.length > 0) {
            await this.uploadFiles(newPatient.id);
          }

          // Create initial triage record
          await this.createInitialTriage(newPatient.id);
          
          alert('Patient added successfully!');
          this.router.navigate(['/patient-queue']);
        } else {
          throw new Error('Failed to create patient');
        }
        
      } catch (error) {
        console.error('Error adding patient:', error);
        alert('Failed to add patient. Please try again.');
      } finally {
        this.isSubmitting = false;
      }
    }
  }

  goBack() {
    this.router.navigate(['/patient-queue']);
  }
}
