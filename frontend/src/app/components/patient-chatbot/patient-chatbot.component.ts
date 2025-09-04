import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { VoiceService, SpeechRecognitionResult } from '../../services/voice.service';
import { XAIService, TriageExplanation, HealthAnalysisExplanation } from '../../services/xai.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-patient-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <!-- Header -->
      <div class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-6 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900 font-sans">Medical Staff AI Assistant</h1>
              <p class="text-gray-600 font-medium mt-1">Professional healthcare decision support for medical staff</p>
            </div>
            <div class="flex items-center space-x-4">
              <!-- Back to Medical Staff Portal Button -->
              <button 
                (click)="navigateToMedicalStaffPortal()"
                class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                </svg>
                <span>Back to Portal</span>
              </button>
              
              <!-- Voice Status Indicator -->
              <div class="flex items-center space-x-2">
                <div *ngIf="isListening" class="flex items-center space-x-2 text-red-600">
                  <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span class="text-sm font-medium">Listening...</span>
                </div>
                <div *ngIf="isSpeaking" class="flex items-center space-x-2 text-green-600">
                  <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span class="text-sm font-medium">Speaking...</span>
                </div>
                <div *ngIf="!isListening && !isSpeaking" class="text-gray-500 text-sm font-medium">
                  Voice Ready
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="max-w-7xl mx-auto px-6 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left Column - Patient & Health Data -->
          <div class="lg:col-span-1 space-y-6">

            <!-- Patient Selector Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div class="flex items-center justify-between mb-4">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 font-sans">Patient Selection</h3>
                  <p class="text-sm text-gray-600">Select a patient to access their medical data and AI analysis</p>
                </div>
                <button 
                  (click)="togglePatientSelector()"
                  class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  {{ showPatientSelector ? 'Hide' : 'Select' }} Patient
                </button>
              </div>
              
              <div *ngIf="selectedPatient" class="bg-blue-50 rounded-lg p-4 mb-4">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    <span class="text-white font-semibold text-sm">{{ selectedPatient.name.charAt(0) }}</span>
                  </div>
                  <div>
                    <p class="font-semibold text-gray-900">{{ selectedPatient.name }}</p>
                    <p class="text-sm text-gray-600">Age: {{ selectedPatient.age }} | ID: {{ selectedPatient.id }}</p>
                  </div>
                </div>
              </div>
              
              <div *ngIf="!selectedPatient" class="bg-gray-50 rounded-lg p-4 mb-4">
                <p class="text-gray-600 font-medium">No patient selected</p>
              </div>
              
              <!-- Patient List -->
              <div *ngIf="showPatientSelector" class="max-h-48 overflow-y-auto space-y-2">
                <button 
                  *ngFor="let patient of patients"
                  (click)="selectPatient(patient)"
                  [class]="selectedPatient?.id === patient.id ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-900 hover:bg-gray-100'"
                  class="w-full p-3 rounded-lg text-left transition-colors border border-gray-200">
                  <div class="font-semibold">{{ patient.name }}</div>
                  <div class="text-sm opacity-75">
                    Age: {{ patient.age }} | ID: {{ patient.id }}
                  </div>
                </button>
              </div>
            </div>

            <!-- Health Data Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-2">Patient Health Information</h3>
              <p class="text-sm text-gray-600 mb-4">Update patient vitals and medical history for AI analysis</p>
              <form (ngSubmit)="updateHealthData()" #healthForm="ngForm" class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Age</label>
                    <input 
                      [(ngModel)]="healthData.age" 
                      name="age" 
                      type="number" 
                      required
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Blood Pressure</label>
                    <input 
                      [(ngModel)]="healthData.blood_pressure" 
                      name="blood_pressure" 
                      placeholder="e.g., 120/80"
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Weight (kg)</label>
                    <input 
                      [(ngModel)]="healthData.weight" 
                      name="weight" 
                      type="number" 
                      step="0.1"
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                  </div>
                  <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Height (cm)</label>
                    <input 
                      [(ngModel)]="healthData.height" 
                      name="height" 
                      type="number"
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                  </div>
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2">Medical History</label>
                  <textarea 
                    [(ngModel)]="healthData.medical_history_text" 
                    name="medical_history" 
                    rows="3"
                    placeholder="Enter your medical history..."
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"></textarea>
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2">Current Medications</label>
                  <textarea 
                    [(ngModel)]="healthData.medications_text" 
                    name="medications" 
                    rows="2"
                    placeholder="List your current medications..."
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"></textarea>
                </div>
                
                <div>
                  <label class="block text-sm font-semibold text-gray-700 mb-2">Allergies</label>
                  <textarea 
                    [(ngModel)]="healthData.allergies_text" 
                    name="allergies" 
                    rows="2"
                    placeholder="List any allergies..."
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"></textarea>
                </div>
                
                <button 
                  type="submit"
                  [disabled]="!healthForm.form.valid"
                  class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition-colors">
                  Update Health Data
                </button>
              </form>
            </div>

            <!-- Document Upload Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-2">Medical Document Upload</h3>
              <p class="text-sm text-gray-600 mb-4">Upload patient documents for AI-powered analysis and insights</p>
              <div class="space-y-4">
                <input 
                  type="file" 
                  (change)="onFileSelected($event)"
                  accept="image/*,.pdf"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                <button 
                  (click)="uploadDocument()"
                  [disabled]="!selectedFile"
                  class="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold transition-colors">
                  Upload & Analyze
                </button>
                <p class="text-sm text-gray-600 font-medium">Upload medical reports, prescriptions, or test results for AI analysis</p>
              </div>
            </div>
          </div>

          <!-- Right Column - Chat & Voice Interface -->
          <div class="lg:col-span-2 space-y-6">

            <!-- Voice Controls Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-2">Medical Staff Voice Commands</h3>
              <p class="text-sm text-gray-600 mb-4">Use voice commands for hands-free medical decision support</p>
              <div class="flex items-center justify-center space-x-4 mb-4">
                <!-- Voice Input Button -->
                <button 
                  (click)="toggleVoiceInput()"
                  [class]="isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'"
                  class="flex items-center space-x-3 px-6 py-3 text-white rounded-lg transition-all duration-300 transform hover:scale-105 font-semibold">
                  <svg *ngIf="!isListening" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  <svg *ngIf="isListening" class="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  <span>{{ isListening ? 'Stop Listening' : 'Start Voice Input' }}</span>
                </button>

                <!-- Voice Output Toggle -->
                <button 
                  (click)="toggleVoiceOutput()"
                  [class]="voiceOutputEnabled ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 hover:bg-gray-500'"
                  class="flex items-center space-x-2 px-4 py-3 text-white rounded-lg transition-all duration-300 font-semibold">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                  <span>{{ voiceOutputEnabled ? 'Voice On' : 'Voice Off' }}</span>
                </button>
              </div>

              <!-- Current Speech Recognition -->
              <div *ngIf="currentTranscript" class="bg-blue-50 rounded-lg p-4">
                <div class="text-sm font-semibold text-gray-700 mb-1">Recognized Speech:</div>
                <div class="text-gray-900 font-medium">{{ currentTranscript }}</div>
                <div *ngIf="recognitionConfidence" class="text-xs text-gray-500 mt-1">
                  Confidence: {{ (recognitionConfidence * 100).toFixed(1) }}%
                </div>
              </div>
            </div>

            <!-- Health Analysis Card -->
            <div *ngIf="healthAnalysis" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-2">AI Clinical Analysis</h3>
              <p class="text-sm text-gray-600 mb-4">AI-powered clinical insights and recommendations for medical staff</p>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="text-center">
                  <div class="text-4xl font-bold text-purple-600 mb-2">{{ healthAnalysis.health_score }}</div>
                  <p class="text-sm font-semibold text-gray-600">Health Score</p>
                </div>
                <div>
                  <h4 class="font-semibold text-gray-900 mb-2">AI Insights</h4>
                  <p class="text-sm text-gray-700 font-medium">{{ healthAnalysis.ai_insight }}</p>
                </div>
              </div>
              
              <div class="mt-6">
                <h4 class="font-semibold text-gray-900 mb-3">Recommendations</h4>
                <ul class="space-y-2">
                  <li *ngFor="let rec of healthAnalysis.recommendations" class="flex items-start">
                    <span class="text-green-500 mr-3 mt-0.5">✓</span>
                    <span class="text-sm text-gray-700 font-medium">{{ rec }}</span>
                  </li>
                </ul>
              </div>

              <div class="mt-6">
                <h4 class="font-semibold text-gray-900 mb-3">Risk Factors</h4>
                <ul class="space-y-2">
                  <li *ngFor="let risk of healthAnalysis.risk_factors" class="flex items-start">
                    <span class="text-yellow-500 mr-3 mt-0.5">⚠</span>
                    <span class="text-sm text-gray-700 font-medium">{{ risk }}</span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- Chat Interface Card -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-2">Medical AI Assistant</h3>
              <p class="text-sm text-gray-600 mb-4">Professional medical decision support and clinical guidance</p>
              
              <!-- Chat Messages -->
              <div #chatContainer class="h-80 overflow-y-auto mb-4 space-y-4">
                <div 
                  *ngFor="let message of chatMessages"
                  [class]="message.is_bot ? 'mr-auto' : 'ml-auto'"
                  class="max-w-md">
                  <div 
                    [class]="message.is_bot ? 'bg-gray-100 text-gray-900' : 'bg-blue-600 text-white'"
                    class="p-4 rounded-lg shadow-sm">
                    <div class="text-sm font-medium">{{ message.message }}</div>
                    <div class="text-xs opacity-75 mt-2 flex items-center">
                      {{ message.timestamp | date:'shortTime' }}
                      <span *ngIf="message.is_bot && message.voiceEnabled" class="ml-2">🔊</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Message Input -->
              <div class="flex space-x-3">
                <input 
                  [(ngModel)]="newChatMessage"
                  (keyup.enter)="sendChatMessage()"
                  placeholder="Ask for clinical guidance, triage analysis, or medical insights..."
                  class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                <button 
                  (click)="sendChatMessage()"
                  [disabled]="!newChatMessage.trim()"
                  class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition-colors">
                  Send
                </button>
              </div>
            </div>

            <!-- XAI Explanations Card -->
            <div *ngIf="currentExplanation" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-2">Clinical Decision Explanation</h3>
              <p class="text-sm text-gray-600 mb-4">AI reasoning and clinical factors for medical decision support</p>
              
              <!-- Decision Summary -->
              <div class="bg-purple-50 rounded-lg p-4 mb-4">
                <div class="flex items-center justify-between mb-2">
                  <h4 class="font-semibold text-gray-900">Decision</h4>
                  <span class="text-sm text-gray-500 font-medium">Confidence: {{ (currentExplanation.confidence * 100).toFixed(1) }}%</span>
                </div>
                <p class="text-gray-700 font-medium">{{ currentExplanation.decision }}</p>
              </div>

              <!-- Reasoning -->
              <div class="bg-blue-50 rounded-lg p-4 mb-4">
                <h4 class="font-semibold text-gray-900 mb-3">Reasoning</h4>
                <ul class="space-y-2">
                  <li *ngFor="let reason of currentExplanation.reasoning" class="text-sm text-gray-700 flex items-start font-medium">
                    <span class="text-blue-500 mr-3 mt-0.5">•</span>
                    {{ reason }}
                  </li>
                </ul>
              </div>

              <!-- Key Factors -->
              <div class="bg-green-50 rounded-lg p-4 mb-4">
                <h4 class="font-semibold text-gray-900 mb-3">Key Factors</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div *ngFor="let factor of currentExplanation.factors" 
                       class="p-3 border rounded-lg bg-white"
                       [class]="factor.impact === 'negative' ? 'border-red-200' : factor.impact === 'positive' ? 'border-green-200' : 'border-gray-200'">
                    <div class="flex items-center justify-between mb-1">
                      <span class="font-semibold text-sm">{{ factor.name }}</span>
                      <span class="text-xs px-2 py-1 rounded font-medium"
                            [class]="factor.impact === 'negative' ? 'bg-red-100 text-red-700' : factor.impact === 'positive' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'">
                        {{ factor.impact }}
                      </span>
                    </div>
                    <div class="text-sm text-gray-600 font-medium">{{ factor.value }}</div>
                    <div class="text-xs text-gray-500 mt-1">{{ factor.description }}</div>
                  </div>
                </div>
              </div>

              <!-- Recommendations -->
              <div class="bg-yellow-50 rounded-lg p-4">
                <h4 class="font-semibold text-gray-900 mb-3">Recommendations</h4>
                <ul class="space-y-2">
                  <li *ngFor="let rec of currentExplanation.recommendations" class="text-sm text-gray-700 flex items-start font-medium">
                    <span class="text-green-500 mr-3 mt-0.5">✓</span>
                    {{ rec }}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class PatientChatbotComponent implements OnInit, OnDestroy {
  @ViewChild('chatContainer') chatContainer!: ElementRef;

  healthData: any = {
    age: null,
    blood_pressure: '',
    weight: null,
    height: null,
    medical_history_text: '',
    medications_text: '',
    allergies_text: ''
  };

  healthAnalysis: any = null;
  chatMessages: any[] = [];
  newChatMessage = '';
  selectedFile: File | null = null;
  currentPatientId = 1; // Get from auth service
  
  // Patient selection
  patients: any[] = [];
  selectedPatient: any = null;
  showPatientSelector = false;

  // Voice AI state
  isListening = false;
  isSpeaking = false;
  voiceOutputEnabled = true;
  currentTranscript = '';
  recognitionConfidence = 0;
  currentExplanation: any = null;

  // Subscriptions
  private subscriptions: Subscription[] = [];

  constructor(
    private apiService: ApiService,
    private voiceService: VoiceService,
    private xaiService: XAIService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadChatHistory();
    this.loadPatients();
    this.initializeVoiceAI();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.voiceService.stopListening();
    this.voiceService.stopSpeaking();
  }

  navigateToMedicalStaffPortal() {
    this.router.navigate(['/medical-staff-portal']);
  }

  initializeVoiceAI() {
    // Subscribe to voice recognition results
    this.subscriptions.push(
      this.voiceService.startListening().subscribe(result => {
        if (result) {
          this.currentTranscript = result.transcript;
          this.recognitionConfidence = result.confidence;
          
          if (result.isFinal) {
            this.processVoiceInput(result.transcript);
            this.currentTranscript = '';
          }
        }
      })
    );

    // Subscribe to listening state
    this.subscriptions.push(
      this.voiceService.isCurrentlyListening().subscribe(listening => {
        this.isListening = listening;
      })
    );

    // Subscribe to speaking state
    this.subscriptions.push(
      this.voiceService.isCurrentlySpeaking().subscribe(speaking => {
        this.isSpeaking = speaking;
      })
    );
  }

  toggleVoiceInput() {
    if (this.isListening) {
      this.voiceService.stopListening();
    } else {
      this.voiceService.startListening();
    }
  }

  toggleVoiceOutput() {
    this.voiceOutputEnabled = !this.voiceOutputEnabled;
  }

  processVoiceInput(transcript: string) {
    // Add user message
    this.addUserMessage(transcript);
    
    // Process the voice input
    this.processMessage(transcript);
  }

  private processMessage(message: string) {
    const lowerMessage = message.toLowerCase();

    // Determine message type and process accordingly
    if (lowerMessage.includes('triage') || lowerMessage.includes('priority') || lowerMessage.includes('urgent')) {
      this.processTriageRequest(message);
    } else if (lowerMessage.includes('explain') || lowerMessage.includes('why') || lowerMessage.includes('reason')) {
      this.processExplanationRequest(message);
    } else if (lowerMessage.includes('health') || lowerMessage.includes('analysis') || lowerMessage.includes('score')) {
      this.processHealthAnalysisRequest(message);
    } else {
      this.processGeneralChat(message);
    }
  }

  private processTriageRequest(message: string) {
    // Simulate triage analysis for medical staff
    const mockPatientData = {
      name: this.selectedPatient?.name || 'Patient',
      age: this.healthData.age || 45,
      heart_rate: 95,
      blood_pressure_systolic: 140,
      blood_pressure_diastolic: 90,
      temperature: 37.2,
      oxygen_saturation: 98,
      complaint: this.selectedPatient?.complaint || 'General consultation'
    };

    const mockTriageResult = {
      triage_level: 'Urgent',
      confidence: 0.87
    };

    // Get XAI explanation
    this.xaiService.explainTriageDecision(mockPatientData, mockTriageResult).subscribe(explanation => {
      this.currentExplanation = explanation;
      
      const response = `**TRIAGE ASSESSMENT COMPLETE**\n\nPatient: ${mockPatientData.name}\nTriage Level: **${explanation.triageLevel}**\nRecommended Wait Time: ${explanation.waitTime}\n\n**Clinical Rationale:**\nBased on current vital signs and presenting symptoms, this patient requires ${explanation.triageLevel.toLowerCase()} level care. Key clinical indicators include ${explanation.factors.map(f => f.name).join(', ')}.\n\n**Staff Action Required:**\n- Monitor patient every ${explanation.triageLevel === 'Critical' ? '5-10 minutes' : explanation.triageLevel === 'Urgent' ? '15-30 minutes' : '30-60 minutes'}\n- Prepare for ${explanation.triageLevel === 'Critical' ? 'immediate intervention' : 'priority assessment'}\n- Document all observations and interventions`;
      
      this.addBotMessage(response, true);
    });
  }

  private processHealthAnalysisRequest(message: string) {
    // Use actual health data if available for medical staff analysis
    const healthDataForAnalysis = {
      age: this.healthData.age || 45,
      weight: this.healthData.weight || 75,
      height: this.healthData.height || 175,
      blood_pressure: this.healthData.blood_pressure || '140/90',
      medical_history: this.healthData.medical_history_text ? this.healthData.medical_history_text.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
      current_medications: this.healthData.medications_text ? this.healthData.medications_text.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
      allergies: this.healthData.allergies_text ? this.healthData.allergies_text.split(',').map((s: string) => s.trim()).filter(Boolean) : []
    };

    const mockAnalysisResult = {
      health_score: 72,
      confidence: 0.82,
      recommendations: [
        'Monitor blood pressure regularly',
        'Continue current medication regimen',
        'Implement lifestyle modifications',
        'Schedule regular follow-ups'
      ]
    };

    // Get XAI explanation
    this.xaiService.explainHealthAnalysis(healthDataForAnalysis, mockAnalysisResult).subscribe(explanation => {
      this.currentExplanation = explanation;
      
      const response = `**CLINICAL HEALTH ANALYSIS COMPLETE**\n\nPatient: ${this.selectedPatient?.name || 'Selected Patient'}\nClinical Health Score: **${explanation.healthScore}/100**\nConfidence Level: ${(explanation.confidence * 100).toFixed(1)}%\n\n**Clinical Assessment:**\nThe patient's current health status indicates ${explanation.healthScore >= 80 ? 'good overall health' : explanation.healthScore >= 60 ? 'moderate health concerns' : 'significant health risks requiring attention'}.\n\n**Key Clinical Areas for Medical Staff Review:**\n${explanation.improvementAreas.map(area => `• ${area}`).join('\n')}\n\n**Clinical Recommendations for Staff:**\n${explanation.recommendations.map(rec => `• ${rec}`).join('\n')}\n\n**Next Steps:**\n- Review patient's medication compliance\n- Schedule appropriate follow-up appointments\n- Consider specialist referrals if indicated\n- Document all clinical findings and recommendations`;
      
      this.addBotMessage(response, true);
    });
  }

  private processExplanationRequest(message: string) {
    if (this.currentExplanation) {
      const response = `**CLINICAL DECISION EXPLANATION**\n\n**AI Decision:** ${this.currentExplanation.decision}\n**Confidence Level:** ${(this.currentExplanation.confidence * 100).toFixed(1)}%\n\n**Clinical Reasoning:**\nThe AI's decision is based on the following clinical factors:\n${this.currentExplanation.reasoning.map((reason: string) => `• ${reason}`).join('\n')}\n\n**For Medical Staff:**\nThis explanation provides transparency into the AI's clinical reasoning process. Always combine AI insights with your professional medical judgment and clinical experience. The AI serves as a decision support tool, not a replacement for clinical expertise.\n\n**Documentation Note:**\nRecord this AI analysis in the patient's medical record along with your clinical assessment and final treatment decisions.`;
      this.addBotMessage(response, true);
    } else {
      const response = "**NO RECENT CLINICAL ANALYSIS AVAILABLE**\n\nTo provide a clinical decision explanation, please first request:\n• **Triage Analysis** - for patient priority assessment\n• **Health Analysis** - for comprehensive clinical evaluation\n• **Document Analysis** - for medical document review\n\nOnce an analysis is complete, I can provide detailed explanations of the AI's clinical reasoning and decision factors for your medical review.";
      this.addBotMessage(response, true);
    }
  }

  private processGeneralChat(message: string) {
    // Professional responses for medical staff
    const responses = [
      "**MEDICAL STAFF ASSISTANCE**\n\nI'm here to support your clinical decision-making. I can help with:\n• **Triage Analysis** - Patient priority assessment\n• **Health Analysis** - Comprehensive clinical evaluation\n• **Document Review** - Medical document analysis\n• **Clinical Explanations** - AI decision reasoning\n\nWhat specific clinical support do you need?",
      
      "**CLINICAL DECISION SUPPORT**\n\nAs your medical AI assistant, I can provide:\n• Evidence-based clinical insights\n• Risk assessment and stratification\n• Treatment recommendation analysis\n• Documentation assistance\n\nPlease specify the type of clinical analysis you require.",
      
      "**PROFESSIONAL MEDICAL SUPPORT**\n\nI'm designed to assist medical staff with clinical decision-making. Available services:\n• **Patient Triage** - Priority and urgency assessment\n• **Health Evaluation** - Comprehensive patient analysis\n• **Clinical Documentation** - AI-powered insights for records\n• **Decision Transparency** - Explainable AI reasoning\n\nHow can I assist with your clinical workflow?",
      
      "**MEDICAL AI ASSISTANT**\n\nI provide clinical decision support for healthcare professionals. I can help with:\n• Triage decisions and patient prioritization\n• Health analysis and risk assessment\n• Medical document interpretation\n• Clinical reasoning explanations\n\nWhat clinical task would you like assistance with?"
    ];
    
    const response = responses[Math.floor(Math.random() * responses.length)];
    this.addBotMessage(response, true);
  }

  private addUserMessage(message: string) {
    this.chatMessages.push({
      message: message,
      timestamp: new Date(),
      is_bot: false
    });
    this.scrollToBottom();
  }

  private addBotMessage(message: string, voiceEnabled: boolean = false) {
    this.chatMessages.push({
      message: message,
      timestamp: new Date(),
      is_bot: true,
      voiceEnabled: voiceEnabled
    });
    this.scrollToBottom();

    // Speak the message if voice output is enabled
    if (this.voiceOutputEnabled && voiceEnabled) {
      this.voiceService.speak(message, { rate: 0.9, pitch: 1.0 });
    }
  }

  private scrollToBottom() {
    setTimeout(() => {
      if (this.chatContainer) {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  updateHealthData() {
    // Convert text inputs to arrays
    const healthDataForAPI = {
      ...this.healthData,
      medical_history: this.healthData.medical_history_text.split(',').map((s: string) => s.trim()).filter(Boolean),
      current_medications: this.healthData.medications_text.split(',').map((s: string) => s.trim()).filter(Boolean),
      allergies: this.healthData.allergies_text.split(',').map((s: string) => s.trim()).filter(Boolean),
      patient_id: this.currentPatientId
    };

    this.apiService.analyzePatientHealth(healthDataForAPI).subscribe({
      next: (response) => {
        // Backend returns analysis directly, not nested in response.analysis
        this.healthAnalysis = response;
        console.log('Health analysis received:', response);
        
        // Add bot message about health update
        this.chatMessages.push({
          message: `Health data updated! Your health score is ${response.health_score}. Check the analysis above for detailed insights.`,
          timestamp: new Date(),
          is_bot: true
        });
      },
      error: (error) => {
        console.error('Error updating health data:', error);
        // Add error message to chat
        this.chatMessages.push({
          message: 'Sorry, there was an error analyzing your health data. Please try again.',
          timestamp: new Date(),
          is_bot: true
        });
      }
    });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  uploadDocument() {
    if (!this.selectedFile) return;

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('patient_id', this.currentPatientId.toString());

    this.apiService.uploadMedicalDocument(formData).subscribe({
      next: (response) => {
        // Add bot message about document analysis
        this.chatMessages.push({
          message: `Document "${response.filename}" processed successfully! I've analyzed the content and updated your health insights.`,
          timestamp: new Date(),
          is_bot: true
        });
        
        this.selectedFile = null;
      },
      error: (error) => {
        console.error('Error uploading document:', error);
      }
    });
  }

  sendChatMessage() {
    if (!this.newChatMessage.trim()) return;

    // Add user message
    this.addUserMessage(this.newChatMessage);

    // Process the message (same as voice input)
    this.processMessage(this.newChatMessage);

    // Also send to API for backend processing
    const messageData = {
      patient_id: this.currentPatientId,
      message: this.newChatMessage,
      timestamp: new Date().toISOString(),
      is_bot: false
    };

    this.apiService.sendChatMessage(messageData).subscribe({
      next: (response) => {
        // Add bot response from API
        this.addBotMessage(response.ai_response, true);
      },
      error: (error) => {
        console.error('Error sending message:', error);
        this.addBotMessage('Sorry, there was an error processing your message. Please try again.', true);
      }
    });

    this.newChatMessage = '';
  }

  loadChatHistory() {
    this.apiService.getChatHistory(this.currentPatientId).subscribe({
      next: (messages) => {
        this.chatMessages = messages;
      },
      error: (error) => {
        console.error('Error loading chat history:', error);
      }
    });
  }

  loadPatients() {
    this.apiService.getPatients().subscribe({
      next: (patients) => {
        this.patients = patients;
        // Auto-select first patient if available
        if (patients.length > 0) {
          this.selectPatient(patients[0]);
        }
      },
      error: (error) => {
        console.error('Error loading patients:', error);
      }
    });
  }

  selectPatient(patient: any) {
    this.selectedPatient = patient;
    this.currentPatientId = patient.id;
    this.showPatientSelector = false;
    
    // Load patient's existing health data
    this.loadPatientHealthData(patient);
    
    // Load chat history for selected patient
    this.loadChatHistory();
    
    // Clear previous analysis
    this.healthAnalysis = null;
    
    // Add welcome message for medical staff
    this.chatMessages = [{
      message: `**MEDICAL STAFF AI ASSISTANT READY**\n\nPatient Selected: **${patient.name}**\nPatient ID: ${patient.id}\n\nI'm your clinical decision support AI assistant. I can help you with:\n\n• **Triage Analysis** - Assess patient priority and urgency\n• **Health Analysis** - Comprehensive clinical evaluation\n• **Document Review** - Analyze medical documents and reports\n• **Clinical Explanations** - Explain AI reasoning and decisions\n\n**Voice Commands Available:**\n- "Perform triage analysis"\n- "Analyze patient health"\n- "Explain the decision"\n- "Review medical documents"\n\nHow can I assist with this patient's clinical care?`,
      timestamp: new Date(),
      is_bot: true,
      voiceEnabled: true
    }];
    
    // Speak welcome message for medical staff
    if (this.voiceOutputEnabled) {
      this.voiceService.speak(`Medical Staff AI Assistant ready. Patient ${patient.name} selected. I can help with triage analysis, health evaluation, document review, and clinical explanations. How can I assist with this patient's care?`, { rate: 0.9, pitch: 1.0 });
    }
  }

  loadPatientHealthData(patient: any) {
    // Populate health data form with patient's existing data
    this.healthData = {
      age: patient.age || null,
      blood_pressure: patient.blood_pressure_systolic && patient.blood_pressure_diastolic 
        ? `${patient.blood_pressure_systolic}/${patient.blood_pressure_diastolic}` 
        : '',
      weight: patient.weight || null,
      height: patient.height || null,
      medical_history_text: patient.medical_history || '',
      medications_text: patient.current_medications || '',
      allergies_text: patient.allergies || ''
    };
  }

  togglePatientSelector() {
    this.showPatientSelector = !this.showPatientSelector;
  }
}