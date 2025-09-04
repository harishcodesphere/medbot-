import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, ChatRoom, Message, Staff } from '../../services/api.service';
import { VoiceService } from '../../services/voice.service';
import { Subscription } from 'rxjs';

interface CommunicationStats {
  totalMessages: number;
  activeRooms: number;
  onlineStaff: number;
  emergencyAlerts: number;
}

interface EmergencyAlert {
  id: number;
  type: 'critical' | 'urgent' | 'code_blue' | 'security';
  message: string;
  location: string;
  timestamp: Date;
  acknowledged: boolean;
  staff_id: number;
}

interface FileShare {
  id: number;
  filename: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: Date;
  roomId: number;
}

interface OnlineStaff extends Staff {
  lastSeen: Date;
}

@Component({
  selector: 'app-enhanced-communication-hub',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <!-- Header -->
      <div class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-6 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900 font-sans">Enhanced Communication Hub</h1>
              <p class="text-gray-600 font-medium mt-1">Advanced medical staff communication and collaboration platform</p>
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
              
              <!-- Communication Stats -->
              <div class="flex items-center space-x-6">
                <div class="text-center">
                  <div class="text-2xl font-bold text-blue-600">{{ stats.totalMessages }}</div>
                  <div class="text-xs text-gray-500">Messages</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-green-600">{{ stats.activeRooms }}</div>
                  <div class="text-xs text-gray-500">Active Rooms</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-purple-600">{{ stats.onlineStaff }}</div>
                  <div class="text-xs text-gray-500">Online Staff</div>
                </div>
                <div class="text-center">
                  <div class="text-2xl font-bold text-red-600">{{ stats.emergencyAlerts }}</div>
                  <div class="text-xs text-gray-500">Alerts</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="max-w-7xl mx-auto px-6 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          <!-- Left Sidebar - Rooms & Staff -->
          <div class="lg:col-span-1 space-y-6">
            
            <!-- Emergency Alerts Panel -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Emergency Alerts</h3>
              <div class="space-y-3">
                <div *ngFor="let alert of emergencyAlerts" 
                     [class]="getAlertClass(alert.type)"
                     class="p-3 rounded-lg border-l-4">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-2">
                      <div class="w-2 h-2 rounded-full animate-pulse" [class]="getAlertDotClass(alert.type)"></div>
                      <span class="text-sm font-semibold">{{ alert.type.toUpperCase() }}</span>
                    </div>
                    <button (click)="acknowledgeAlert(alert.id)" 
                            class="text-xs bg-white/20 px-2 py-1 rounded hover:bg-white/30">
                      ACK
                    </button>
                  </div>
                  <p class="text-sm mt-1">{{ alert.message }}</p>
                  <p class="text-xs opacity-75 mt-1">{{ alert.location }} • {{ alert.timestamp | date:'shortTime' }}</p>
                </div>
                <div *ngIf="emergencyAlerts.length === 0" class="text-center text-gray-500 py-4">
                  <div class="text-green-500 text-2xl mb-2">✓</div>
                  <p class="text-sm">No active alerts</p>
                </div>
              </div>
            </div>

            <!-- Chat Rooms -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold text-gray-900 font-sans">Chat Rooms</h3>
                <button (click)="showCreateRoom = true" 
                        class="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                  + New
                </button>
              </div>
              <div class="space-y-2">
                <div *ngFor="let room of chatRooms" 
                     (click)="selectRoom(room)"
                     [class]="selectedRoom?.id === room.id ? 'bg-blue-50 border-blue-500' : 'bg-gray-50 hover:bg-gray-100'"
                     class="p-3 rounded-lg border-2 cursor-pointer transition-all duration-200">
                  <div class="flex items-center justify-between">
                    <div>
                      <div class="font-medium text-gray-900 text-sm">{{ room.name }}</div>
                      <div class="text-xs text-gray-500">{{ room.room_type }}</div>
                    </div>
                                         <div class="flex items-center space-x-2">
                       <div class="w-2 h-2 rounded-full bg-green-500"></div>
                       <span class="text-xs text-gray-500">{{ room.participants.length }}</span>
                     </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Online Staff -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Online Staff</h3>
              <div class="space-y-2">
                <div *ngFor="let staff of onlineStaff" class="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50">
                  <div class="relative">
                    <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span class="text-white text-sm font-semibold">{{ staff.name.charAt(0) }}</span>
                    </div>
                    <div class="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">{{ staff.name }}</div>
                    <div class="text-xs text-gray-500">{{ staff.role }}</div>
                  </div>
                                     <div class="text-xs text-gray-400">{{ getStaffLastSeen(staff) | date:'shortTime' }}</div>
                </div>
              </div>
            </div>

          </div>

          <!-- Main Chat Area -->
          <div class="lg:col-span-2 space-y-6">
            
            <!-- Chat Interface -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200">
              <!-- Chat Header -->
              <div *ngIf="selectedRoom" class="p-6 border-b border-gray-200">
                <div class="flex items-center justify-between">
                  <div>
                    <h3 class="text-xl font-semibold text-gray-900 font-sans">{{ selectedRoom.name }}</h3>
                    <p class="text-sm text-gray-600">{{ selectedRoom.room_type }} • {{ selectedRoom.participants.length }} participants</p>
                  </div>
                  <div class="flex items-center space-x-3">
                    <!-- Voice Call Button -->
                    <button (click)="startVoiceCall()" 
                            class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span>Voice Call</span>
                    </button>
                    <!-- File Share Button -->
                    <button (click)="showFileUpload = true" 
                            class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <span>Share File</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Messages Area -->
              <div *ngIf="selectedRoom" class="h-96 overflow-y-auto p-6 space-y-4" #messagesContainer>
                <div *ngFor="let message of messages" 
                     [class]="message.staff_id === currentStaffId ? 'ml-auto' : 'mr-auto'"
                     class="max-w-md">
                  
                  <!-- Message Content -->
                  <div [class]="message.staff_id === currentStaffId ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'"
                       class="p-4 rounded-lg shadow-sm">
                    
                    <!-- Message Header -->
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-sm font-semibold">{{ getStaffName(message.staff_id) }}</span>
                      <span class="text-xs opacity-75">{{ message.timestamp | date:'shortTime' }}</span>
                    </div>
                    
                    <!-- Message Body -->
                    <div class="text-sm">{{ message.content }}</div>
                    
                    <!-- Message Type Indicators -->
                    <div *ngIf="message.message_type !== 'text'" class="flex items-center space-x-2 mt-2">
                      <span *ngIf="message.message_type === 'file'" class="text-xs bg-white/20 px-2 py-1 rounded">
                        📎 File
                      </span>
                      <span *ngIf="message.message_type === 'voice'" class="text-xs bg-white/20 px-2 py-1 rounded">
                        🎤 Voice
                      </span>
                      <span *ngIf="message.message_type === 'emergency'" class="text-xs bg-red-500/20 px-2 py-1 rounded">
                        🚨 Emergency
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- No Room Selected -->
              <div *ngIf="!selectedRoom" class="h-96 flex items-center justify-center text-gray-500">
                <div class="text-center">
                  <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <h3 class="text-lg font-medium text-gray-900 mb-2">Select a Chat Room</h3>
                  <p class="text-sm text-gray-500">Choose a room from the sidebar to start communicating</p>
                </div>
              </div>

              <!-- Message Input -->
              <div *ngIf="selectedRoom" class="p-6 border-t border-gray-200">
                <div class="flex space-x-3">
                  <!-- Voice Input Button -->
                  <button (click)="toggleVoiceInput()" 
                          [class]="isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-500 hover:bg-gray-600'"
                          class="px-4 py-3 text-white rounded-lg transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </button>
                  
                  <!-- Text Input -->
                  <input [(ngModel)]="newMessage"
                         (keyup.enter)="sendMessage()"
                         placeholder="Type your message or use voice input..."
                         class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                  
                  <!-- Send Button -->
                  <button (click)="sendMessage()" 
                          [disabled]="!newMessage.trim()"
                          class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition-colors">
                    Send
                  </button>
                </div>
                
                <!-- Voice Status -->
                <div *ngIf="isListening" class="mt-3 p-3 bg-red-50 rounded-lg">
                  <div class="flex items-center space-x-2">
                    <div class="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span class="text-sm font-medium text-red-700">Listening... Speak now</span>
                  </div>
                  <div *ngIf="currentTranscript" class="mt-2 text-sm text-gray-700">
                    "{{ currentTranscript }}"
                  </div>
                </div>
              </div>
            </div>

            <!-- File Sharing Panel -->
            <div *ngIf="selectedRoom" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Shared Files</h3>
              <div class="space-y-3">
                <div *ngFor="let file of sharedFiles" class="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div class="flex-1">
                    <div class="text-sm font-medium text-gray-900">{{ file.filename }}</div>
                    <div class="text-xs text-gray-500">{{ formatFileSize(file.fileSize) }} • {{ file.uploadedBy }}</div>
                  </div>
                  <button class="text-blue-600 hover:text-blue-800 text-sm font-medium">Download</button>
                </div>
                <div *ngIf="sharedFiles.length === 0" class="text-center text-gray-500 py-4">
                  <p class="text-sm">No files shared yet</p>
                </div>
              </div>
            </div>

          </div>

          <!-- Right Sidebar - AI Assistant & Analytics -->
          <div class="lg:col-span-1 space-y-6">
            
            <!-- AI Communication Assistant -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">AI Assistant</h3>
              <div class="space-y-3">
                <button (click)="translateMessage()" 
                        class="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-3 rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all duration-200 text-sm font-medium">
                  🌐 Translate Message
                </button>
                <button (click)="suggestResponse()" 
                        class="w-full bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-3 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 text-sm font-medium">
                  💡 Suggest Response
                </button>
                <button (click)="summarizeConversation()" 
                        class="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 text-sm font-medium">
                  📝 Summarize Chat
                </button>
                <button (click)="generateReport()" 
                        class="w-full bg-gradient-to-r from-orange-600 to-orange-700 text-white px-4 py-3 rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all duration-200 text-sm font-medium">
                  📊 Generate Report
                </button>
              </div>
            </div>

            <!-- Communication Analytics -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Analytics</h3>
              <div class="space-y-4">
                <div class="text-center p-4 bg-blue-50 rounded-lg">
                  <div class="text-2xl font-bold text-blue-600">{{ getResponseTime() }}s</div>
                  <div class="text-sm text-gray-600">Avg Response Time</div>
                </div>
                <div class="text-center p-4 bg-green-50 rounded-lg">
                  <div class="text-2xl font-bold text-green-600">{{ getMessageCount() }}</div>
                  <div class="text-sm text-gray-600">Messages Today</div>
                </div>
                <div class="text-center p-4 bg-purple-50 rounded-lg">
                  <div class="text-2xl font-bold text-purple-600">{{ getActiveHours() }}h</div>
                  <div class="text-sm text-gray-600">Active Hours</div>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Quick Actions</h3>
              <div class="space-y-3">
                <button (click)="sendEmergencyAlert()" 
                        class="w-full bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                  🚨 Emergency Alert
                </button>
                <button (click)="broadcastMessage()" 
                        class="w-full bg-yellow-600 text-white px-4 py-3 rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium">
                  📢 Broadcast Message
                </button>
                <button (click)="scheduleMeeting()" 
                        class="w-full bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium">
                  📅 Schedule Meeting
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>

      <!-- Create Room Modal -->
      <div *ngIf="showCreateRoom" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-6 rounded-xl w-96 shadow-xl">
          <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Create New Chat Room</h3>
          <form (ngSubmit)="createRoom()" #roomForm="ngForm">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Room Name</label>
              <input [(ngModel)]="newRoom.name" 
                     name="name" 
                     required
                     class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <select [(ngModel)]="newRoom.room_type" 
                      name="room_type" 
                      required
                      class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium">
                <option value="">Select Type</option>
                <option value="general">General Discussion</option>
                <option value="case_specific">Case Specific</option>
                <option value="department">Department</option>
                <option value="emergency">Emergency Response</option>
                <option value="training">Training & Education</option>
              </select>
            </div>
            <div class="flex justify-end space-x-3">
              <button type="button"
                      (click)="showCreateRoom = false"
                      class="px-4 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 font-medium transition-colors">
                Cancel
              </button>
              <button type="submit"
                      [disabled]="!roomForm.form.valid"
                      class="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold transition-colors">
                Create Room
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- File Upload Modal -->
      <div *ngIf="showFileUpload" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-6 rounded-xl w-96 shadow-xl">
          <h3 class="text-lg font-semibold text-gray-900 font-sans mb-4">Share File</h3>
          <div class="space-y-4">
            <input type="file" 
                   (change)="onFileSelected($event)"
                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <div class="flex justify-end space-x-3">
              <button (click)="showFileUpload = false"
                      class="px-4 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 font-medium transition-colors">
                Cancel
              </button>
              <button (click)="uploadFile()"
                      [disabled]="!selectedFile"
                      class="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 font-semibold transition-colors">
                Upload
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: []
})
export class EnhancedCommunicationHubComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  // Core Data
  chatRooms: ChatRoom[] = [];
  selectedRoom: ChatRoom | null = null;
  messages: Message[] = [];
  onlineStaff: OnlineStaff[] = [];
  emergencyAlerts: EmergencyAlert[] = [];
  sharedFiles: FileShare[] = [];
  
  // UI State
  showCreateRoom = false;
  showFileUpload = false;
  newMessage = '';
  selectedFile: File | null = null;
  
  // Voice & Communication
  isListening = false;
  currentTranscript = '';
  currentStaffId = 1; // Get from auth service
  
  // Stats
  stats: CommunicationStats = {
    totalMessages: 0,
    activeRooms: 0,
    onlineStaff: 0,
    emergencyAlerts: 0
  };
  
  // New Room Data
  newRoom: any = {
    name: '',
    room_type: '',
    participants: []
  };
  
  // WebSocket
  websocket: WebSocket | null = null;
  
  // Subscriptions
  private subscriptions: Subscription[] = [];

  constructor(
    private apiService: ApiService,
    private voiceService: VoiceService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadInitialData();
    this.initializeVoiceAI();
    this.simulateRealTimeData();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.websocket) {
      this.websocket.close();
    }
    this.voiceService.stopListening();
    this.voiceService.stopSpeaking();
  }

  loadInitialData() {
    // Load chat rooms
    this.apiService.getStaffChatRooms(this.currentStaffId).subscribe({
      next: (rooms: ChatRoom[]) => {
        this.chatRooms = rooms;
        this.stats.activeRooms = rooms.length;
      },
      error: (error: any) => {
        console.error('Error loading chat rooms:', error);
      }
    });

    // Load online staff
    this.loadOnlineStaff();
    
    // Load emergency alerts
    this.loadEmergencyAlerts();
  }

  loadOnlineStaff() {
    // Simulate online staff data
    this.onlineStaff = [
      { id: 1, name: 'Dr. Sarah Johnson', role: 'doctor', email: 'sarah@hospital.com', is_active: true, lastSeen: new Date() },
      { id: 2, name: 'Nurse Mike Chen', role: 'nurse', email: 'mike@hospital.com', is_active: true, lastSeen: new Date() },
      { id: 3, name: 'Dr. Emily Rodriguez', role: 'doctor', email: 'emily@hospital.com', is_active: true, lastSeen: new Date() },
      { id: 4, name: 'Admin Lisa Park', role: 'admin', email: 'lisa@hospital.com', is_active: true, lastSeen: new Date() }
    ];
    this.stats.onlineStaff = this.onlineStaff.length;
  }

  loadEmergencyAlerts() {
    // Simulate emergency alerts
    this.emergencyAlerts = [
      {
        id: 1,
        type: 'critical',
        message: 'Patient in Room 204 requires immediate attention',
        location: 'Room 204',
        timestamp: new Date(),
        acknowledged: false,
        staff_id: 1
      },
      {
        id: 2,
        type: 'code_blue',
        message: 'Code Blue activated in Emergency Department',
        location: 'Emergency Department',
        timestamp: new Date(Date.now() - 300000),
        acknowledged: false,
        staff_id: 2
      }
    ];
    this.stats.emergencyAlerts = this.emergencyAlerts.length;
  }

  initializeVoiceAI() {
    // Subscribe to voice recognition results
    this.subscriptions.push(
      this.voiceService.startListening().subscribe(result => {
        if (result) {
          this.currentTranscript = result.transcript;
          
          if (result.isFinal) {
            this.newMessage = result.transcript;
            this.currentTranscript = '';
            this.sendMessage();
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
  }

  selectRoom(room: ChatRoom) {
    this.selectedRoom = room;
    this.loadRoomMessages(room.id);
    this.connectWebSocket(room.id);
    this.loadSharedFiles(room.id);
  }

  loadRoomMessages(roomId: number) {
    this.apiService.getRoomMessages(roomId).subscribe({
      next: (messages: Message[]) => {
        this.messages = messages;
        this.stats.totalMessages += messages.length;
        this.scrollToBottom();
      },
      error: (error: any) => {
        console.error('Error loading messages:', error);
      }
    });
  }

  loadSharedFiles(roomId: number) {
    // Simulate shared files
    this.sharedFiles = [
      {
        id: 1,
        filename: 'Patient_Report_204.pdf',
        fileType: 'pdf',
        fileSize: 1024000,
        uploadedBy: 'Dr. Sarah Johnson',
        uploadedAt: new Date(),
        roomId: roomId
      },
      {
        id: 2,
        filename: 'X-Ray_Results.jpg',
        fileType: 'image',
        fileSize: 512000,
        uploadedBy: 'Nurse Mike Chen',
        uploadedAt: new Date(Date.now() - 3600000),
        roomId: roomId
      }
    ];
  }

  connectWebSocket(roomId: number) {
    if (this.websocket) {
      this.websocket.close();
    }

    this.websocket = new WebSocket(`ws://localhost:8000/api/v1/ws/chat/${roomId}/${this.currentStaffId}`);
    
    this.websocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.messages.push(message);
      this.scrollToBottom();
    };
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedRoom) return;

    const messageData = {
      content: this.newMessage,
      message_type: 'text',
      staff_id: this.currentStaffId
    };

    this.apiService.sendMessage(this.selectedRoom.id, messageData).subscribe({
      next: (message: Message) => {
        this.messages.push(message);
        this.newMessage = '';
        this.scrollToBottom();
      },
      error: (error: any) => {
        console.error('Error sending message:', error);
      }
    });
  }

  createRoom() {
    const roomData = {
      name: this.newRoom.name,
      room_type: this.newRoom.room_type,
      participants: [this.currentStaffId]
    };

    this.apiService.createChatRoom(roomData).subscribe({
      next: (room: ChatRoom) => {
        this.chatRooms.push(room);
        this.showCreateRoom = false;
        this.newRoom = { name: '', room_type: '', participants: [] };
        this.stats.activeRooms = this.chatRooms.length;
      },
      error: (error: any) => {
        console.error('Error creating room:', error);
      }
    });
  }

  toggleVoiceInput() {
    if (this.isListening) {
      this.voiceService.stopListening();
    } else {
      this.voiceService.startListening();
    }
  }

  startVoiceCall() {
    // Implement voice call functionality
    console.log('Starting voice call...');
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  uploadFile() {
    if (!this.selectedFile || !this.selectedRoom) return;

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('room_id', this.selectedRoom.id.toString());
    formData.append('staff_id', this.currentStaffId.toString());

    // Simulate file upload
    const newFile: FileShare = {
      id: Date.now(),
      filename: this.selectedFile.name,
      fileType: this.selectedFile.type,
      fileSize: this.selectedFile.size,
      uploadedBy: 'Current User',
      uploadedAt: new Date(),
      roomId: this.selectedRoom.id
    };

    this.sharedFiles.unshift(newFile);
    this.showFileUpload = false;
    this.selectedFile = null;
  }

  acknowledgeAlert(alertId: number) {
    const alert = this.emergencyAlerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      this.stats.emergencyAlerts = this.emergencyAlerts.filter(a => !a.acknowledged).length;
    }
  }

  navigateToMedicalStaffPortal() {
    this.router.navigate(['/medical-staff-portal']);
  }

  // AI Assistant Functions
  translateMessage() {
    console.log('Translating message...');
  }

  suggestResponse() {
    console.log('Suggesting response...');
  }

  summarizeConversation() {
    console.log('Summarizing conversation...');
  }

  generateReport() {
    console.log('Generating report...');
  }

  // Quick Actions
  sendEmergencyAlert() {
    console.log('Sending emergency alert...');
  }

  broadcastMessage() {
    console.log('Broadcasting message...');
  }

  scheduleMeeting() {
    console.log('Scheduling meeting...');
  }

  // Utility Functions
  getStaffName(staffId: number): string {
    const staff = this.onlineStaff.find(s => s.id === staffId);
    return staff ? staff.name : 'Unknown Staff';
  }

  getStaffLastSeen(staff: OnlineStaff): Date {
    return staff.lastSeen || new Date();
  }

  getAlertClass(type: string): string {
    const classes = {
      'critical': 'bg-red-50 border-red-200 text-red-800',
      'urgent': 'bg-orange-50 border-orange-200 text-orange-800',
      'code_blue': 'bg-blue-50 border-blue-200 text-blue-800',
      'security': 'bg-purple-50 border-purple-200 text-purple-800'
    };
    return classes[type as keyof typeof classes] || 'bg-gray-50 border-gray-200 text-gray-800';
  }

  getAlertDotClass(type: string): string {
    const classes = {
      'critical': 'bg-red-500',
      'urgent': 'bg-orange-500',
      'code_blue': 'bg-blue-500',
      'security': 'bg-purple-500'
    };
    return classes[type as keyof typeof classes] || 'bg-gray-500';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  // Analytics Functions
  getResponseTime(): number {
    return Math.floor(Math.random() * 30) + 10; // Simulate 10-40 seconds
  }

  getMessageCount(): number {
    return Math.floor(Math.random() * 100) + 50; // Simulate 50-150 messages
  }

  getActiveHours(): number {
    return Math.floor(Math.random() * 8) + 4; // Simulate 4-12 hours
  }

  simulateRealTimeData() {
    // Simulate real-time updates
    setInterval(() => {
      // Update online staff last seen times
      this.onlineStaff.forEach(staff => {
        staff.lastSeen = new Date();
      });
    }, 30000); // Update every 30 seconds
  }
}
