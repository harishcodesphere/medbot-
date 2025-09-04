import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, Patient } from '../../services/api.service';

@Component({
  selector: 'app-medical-staff-portal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <!-- Header -->
      <header class="bg-white/90 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <div class="w-10 h-10 bg-gradient-to-r from-green-600 to-blue-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div>
                <h1 class="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  Medical Staff Portal
                </h1>
                <p class="text-sm text-gray-600">Patient Management & Communication</p>
              </div>
            </div>
            
            <div class="flex items-center space-x-4">
              <button 
                (click)="navigateToPatientQueue()"
                class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Patient Queue
              </button>
              <button 
                (click)="navigateToAddPatient()"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Add Patient
              </button>
              <div class="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                M
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-6 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Quick Actions -->
          <div class="lg:col-span-1 space-y-6">
            <!-- Staff Status -->
            <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
              <h3 class="text-lg font-bold text-gray-900 mb-4">Staff Status</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">Current Shift:</span>
                  <span class="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Morning</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">Department:</span>
                  <span class="text-sm font-medium text-gray-900">Emergency</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">Status:</span>
                  <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">Available</span>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
              <h3 class="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div class="space-y-3">
                <button 
                  (click)="navigateToAddPatient()"
                  class="w-full p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                  <span class="flex items-center space-x-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                    </svg>
                    <span>Add New Patient</span>
                  </span>
                </button>
                
                <button 
                  (click)="navigateToPatientQueue()"
                  class="w-full p-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                  <span class="flex items-center space-x-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                    </svg>
                    <span>View Patient Queue</span>
                  </span>
                </button>
                
                <button 
                  (click)="navigateToCommunicationHub()"
                  class="w-full p-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                  <span class="flex items-center space-x-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                    </svg>
                    <span>Communication Hub</span>
                  </span>
                </button>
                
                <button 
                  (click)="navigateToPatientChatbot()"
                  class="w-full p-3 bg-gradient-to-r from-indigo-500 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                  <span class="flex items-center space-x-2">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                    </svg>
                    <span>Medical Staff AI</span>
                  </span>
                </button>
              </div>
            </div>

            <!-- Recent Activity -->
            <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
              <h3 class="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
              <div class="space-y-3">
                <div class="flex items-center space-x-3">
                  <div class="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span class="text-sm text-gray-600">Patient John Doe added</span>
                  <span class="text-xs text-gray-400">2 min ago</span>
                </div>
                <div class="flex items-center space-x-3">
                  <div class="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span class="text-sm text-gray-600">Triage updated for Jane Smith</span>
                  <span class="text-xs text-gray-400">5 min ago</span>
                </div>
                <div class="flex items-center space-x-3">
                  <div class="w-2 h-2 bg-purple-400 rounded-full"></div>
                  <span class="text-sm text-gray-600">AI analysis completed</span>
                  <span class="text-xs text-gray-400">8 min ago</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Patient Overview -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Current Patients -->
            <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-lg font-bold text-gray-900">Current Patients</h3>
                <div class="flex space-x-2">
                  <button 
                    (click)="refreshPatients()"
                    class="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                  </button>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div *ngFor="let patient of currentPatients" class="patient-card bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200/50 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                  <div class="flex items-center justify-between mb-3">
                    <h4 class="font-semibold text-gray-900">{{ patient.name }}</h4>
                    <span [class]="getTriageColor(patient.current_triage_level)" class="px-2 py-1 rounded-full text-xs font-medium">
                      {{ patient.current_triage_level || 'Pending' }}
                    </span>
                  </div>
                  
                  <div class="space-y-2 text-sm">
                    <div class="flex items-center space-x-2">
                      <span class="text-gray-500">Age:</span>
                      <span class="text-gray-900">{{ patient.age }}</span>
                    </div>
                    <div class="flex items-center space-x-2">
                      <span class="text-gray-500">Complaint:</span>
                      <span class="text-gray-900">{{ patient.complaint }}</span>
                    </div>
                    <div class="flex items-center space-x-2">
                      <span class="text-gray-500">Wait Time:</span>
                      <span class="text-gray-900">{{ patient.wait_time_minutes || 0 }} min</span>
                    </div>
                  </div>
                  
                  <div class="flex space-x-2 mt-3">
                    <button 
                      (click)="viewPatientDetails(patient)"
                      class="flex-1 p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-xs">
                      View Details
                    </button>
                    <button 
                      (click)="updateTriage(patient)"
                      class="flex-1 p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-xs">
                      Update Triage
                    </button>
                  </div>
                </div>
              </div>
              
              <div *ngIf="currentPatients.length === 0" class="text-center py-8">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                </div>
                <p class="text-gray-500">No patients in queue</p>
                <button 
                  (click)="navigateToAddPatient()"
                  class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Add First Patient
                </button>
              </div>
            </div>

            <!-- Communication Hub -->
            <div *ngIf="showCommunicationHub" class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-bold text-gray-900">Communication Hub</h3>
                <button 
                  (click)="showCommunicationHub = false"
                  class="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-blue-50 rounded-lg p-4">
                  <h4 class="font-medium text-blue-900 mb-2">Send Message to Doctors</h4>
                  <textarea 
                    [(ngModel)]="doctorMessage"
                    placeholder="Type your message..."
                    rows="3"
                    class="w-full p-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"></textarea>
                  <button 
                    (click)="sendMessage('Doctor')"
                    [disabled]="!doctorMessage.trim()"
                    class="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
                    Send to Doctors
                  </button>
                </div>
                
                <div class="bg-green-50 rounded-lg p-4">
                  <h4 class="font-medium text-green-900 mb-2">Send Message to Nurses</h4>
                  <textarea 
                    [(ngModel)]="nurseMessage"
                    placeholder="Type your message..."
                    rows="3"
                    class="w-full p-2 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"></textarea>
                  <button 
                    (click)="sendMessage('Nurse')"
                    [disabled]="!nurseMessage.trim()"
                    class="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors text-sm">
                    Send to Nurses
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .patient-card {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .patient-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    }
    
    button {
      transition: all 0.2s ease;
    }
    
    button:hover {
      transform: translateY(-1px);
    }
  `]
})
export class MedicalStaffPortalComponent implements OnInit {
  currentPatients: Patient[] = [];
  showCommunicationHub = false;
  doctorMessage = '';
  nurseMessage = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCurrentPatients();
  }

  loadCurrentPatients() {
    this.apiService.getPatients().subscribe({
      next: (data) => {
        this.currentPatients = data.slice(0, 6); // Show first 6 patients
      },
      error: (error) => {
        console.error('Error loading patients:', error);
      }
    });
  }

  refreshPatients() {
    this.loadCurrentPatients();
  }

  getTriageColor(level?: string): string {
    switch (level) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'Urgent': return 'bg-orange-100 text-orange-800';
      case 'Standard': return 'bg-yellow-100 text-yellow-800';
      case 'Non-urgent': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  navigateToAddPatient() {
    this.router.navigate(['/patient-add']);
  }

  navigateToPatientQueue() {
    this.router.navigate(['/patient-queue']);
  }

  navigateToCommunicationHub() {
    this.router.navigate(['/communication-hub']);
  }

  navigateToPatientChatbot() {
    this.router.navigate(['/patient-chatbot']);
  }

  viewPatientDetails(patient: Patient) {
    this.router.navigate(['/patient', patient.id]);
  }

  updateTriage(patient: Patient) {
    // Navigate to patient details with triage update mode
    this.router.navigate(['/patient', patient.id], { queryParams: { mode: 'triage' } });
  }

  sendMessage(role: string) {
    const message = role === 'Doctor' ? this.doctorMessage : this.nurseMessage;
    if (message.trim()) {
      // In real app, this would send to the communication service
      console.log(`Sending message to ${role}s:`, message);
      alert(`Message sent to ${role}s: ${message}`);
      
      // Clear the message
      if (role === 'Doctor') {
        this.doctorMessage = '';
      } else {
        this.nurseMessage = '';
      }
    }
  }
}
