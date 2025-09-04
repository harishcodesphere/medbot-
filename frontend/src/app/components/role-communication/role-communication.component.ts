import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Staff } from '../../services/api.service';

interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: Date;
  role: string;
  department?: string;
  isUrgent: boolean;
}

@Component({
  selector: 'app-role-communication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h3 class="text-2xl font-bold text-gray-900">Communication Hub</h3>
          <p class="text-sm text-gray-600 mt-1">Role-based communication channels for seamless collaboration</p>
        </div>
        <div class="flex items-center space-x-3">
          <div class="flex items-center space-x-2">
            <span class="text-sm text-gray-600">Current Role:</span>
            <span class="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl text-sm font-medium shadow-lg">
              {{ currentRole }}
            </span>
          </div>
        </div>
      </div>

      <!-- Communication Channels Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <!-- Doctors Channel -->
        <div class="communication-channel bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div class="flex items-center space-x-3 mb-4">
            <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
            </div>
            <div>
              <h4 class="text-lg font-semibold text-gray-900">Doctors Channel</h4>
              <p class="text-sm text-gray-600">Peer consultation & case discussions</p>
            </div>
          </div>
          
          <div class="space-y-3 mb-4 max-h-40 overflow-y-auto">
            <div *ngFor="let msg of getMessagesByRole('Doctor')" class="bg-blue-50 rounded-lg p-3">
              <div class="flex items-center justify-between mb-1">
                <span class="font-medium text-blue-900 text-sm">{{ msg.sender }}</span>
                <div class="flex items-center space-x-2">
                  <span class="text-xs text-blue-600">{{ msg.timestamp | date:'shortTime' }}</span>
                  <span *ngIf="msg.isUrgent" class="px-2 py-1 bg-red-100 text-red-600 rounded-full text-xs font-medium">URGENT</span>
                </div>
              </div>
              <p class="text-blue-800 text-sm">{{ msg.content }}</p>
            </div>
          </div>
          
          <button 
            (click)="sendMessage('Doctor')"
            class="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105">
            <span class="flex items-center justify-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
              </svg>
              <span>Send Message</span>
            </span>
          </button>
        </div>

        <!-- Nurses Channel -->
        <div class="communication-channel bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div class="flex items-center space-x-3 mb-4">
            <div class="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div>
              <h4 class="text-lg font-semibold text-gray-900">Nurses Channel</h4>
              <p class="text-sm text-gray-600">Shift handovers & care coordination</p>
            </div>
          </div>
          
          <div class="space-y-3 mb-4 max-h-40 overflow-y-auto">
            <div *ngFor="let msg of getMessagesByRole('Nurse')" class="bg-green-50 rounded-lg p-3">
              <div class="flex items-center justify-between mb-1">
                <span class="font-medium text-green-900 text-sm">{{ msg.sender }}</span>
                <div class="flex items-center space-x-2">
                  <span class="text-xs text-green-600">{{ msg.timestamp | date:'shortTime' }}</span>
                  <span *ngIf="msg.isUrgent" class="px-2 py-1 bg-red-100 text-red-600 rounded-full text-xs font-medium">URGENT</span>
                </div>
              </div>
              <p class="text-green-800 text-sm">{{ msg.content }}</p>
            </div>
          </div>
          
          <button 
            (click)="sendMessage('Nurse')"
            class="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105">
            <span class="flex items-center justify-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
              </svg>
              <span>Send Message</span>
            </span>
          </button>
        </div>

        <!-- General Channel -->
        <div class="communication-channel bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div class="flex items-center space-x-3 mb-4">
            <div class="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"/>
              </svg>
            </div>
            <div>
              <h4 class="text-lg font-semibold text-gray-900">General Channel</h4>
              <p class="text-sm text-gray-600">Cross-role communication & updates</p>
            </div>
          </div>
          
          <div class="space-y-3 mb-4 max-h-40 overflow-y-auto">
            <div *ngFor="let msg of getMessagesByRole('General')" class="bg-purple-50 rounded-lg p-3">
              <div class="flex items-center justify-between mb-1">
                <span class="font-medium text-purple-900 text-sm">{{ msg.sender }}</span>
                <div class="flex items-center space-x-2">
                  <span class="text-xs text-purple-600">{{ msg.timestamp | date:'shortTime' }}</span>
                  <span *ngIf="msg.isUrgent" class="px-2 py-1 bg-red-100 text-red-600 rounded-full text-xs font-medium">URGENT</span>
                </div>
              </div>
              <p class="text-purple-800 text-sm">{{ msg.content }}</p>
            </div>
          </div>
          
          <button 
            (click)="sendMessage('General')"
            class="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105">
            <span class="flex items-center justify-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
              </svg>
              <span>Send Message</span>
            </span>
          </button>
        </div>
      </div>

      <!-- Admin Announcements Section -->
      <div *ngIf="currentRole === 'Admin'" class="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200/50 shadow-lg">
        <div class="flex items-center space-x-3 mb-4">
          <div class="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.116A1 1 0 0112 4h8a1 1 0 011 1v8a1 1 0 01-1 1h-8a1 1 0 01-1-1v-1a1 1 0 00-1-1H9a1 1 0 00-1 1v1a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1h1a1 1 0 001-1z"/>
            </svg>
          </div>
          <div>
            <h4 class="text-lg font-semibold text-orange-900">Admin Announcements</h4>
            <p class="text-sm text-orange-700">Send important announcements to all staff members</p>
          </div>
        </div>
        
        <div class="flex space-x-4">
          <input 
            [(ngModel)]="adminMessage"
            placeholder="Type your announcement..."
            class="flex-1 px-4 py-3 border border-orange-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white/80 backdrop-blur-sm">
          <button 
            (click)="sendAdminAnnouncement()"
            [disabled]="!adminMessage.trim()"
            class="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
            <span class="flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.116A1 1 0 0112 4h8a1 1 0 011 1v8a1 1 0 01-1 1h-8a1 1 0 01-1-1v-1a1 1 0 00-1-1H9a1 1 0 00-1 1v1a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1h1a1 1 0 001-1z"/>
              </svg>
              <span>Broadcast</span>
            </span>
          </button>
        </div>
      </div>

      <!-- Message Modal -->
      <div *ngIf="showMessageModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-8 w-full max-w-lg mx-4 shadow-2xl">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold text-gray-900">Send Message to {{ selectedChannel }}</h3>
            <button 
              (click)="cancelMessage()"
              class="p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          
          <div class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Message Content</label>
              <textarea 
                [(ngModel)]="newMessage"
                rows="4"
                placeholder="Type your message here..."
                class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"></textarea>
            </div>
            
            <div class="flex items-center space-x-3">
              <input 
                type="checkbox" 
                [(ngModel)]="isUrgent"
                id="isUrgent"
                class="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-red-500">
              <label for="isUrgent" class="text-sm font-medium text-gray-700">Mark as Urgent Message</label>
            </div>
            
            <div class="flex space-x-4 pt-4">
              <button 
                (click)="submitMessage()"
                [disabled]="!newMessage.trim()"
                class="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                <span class="flex items-center justify-center space-x-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                  </svg>
                  <span>Send Message</span>
                </span>
              </button>
              <button 
                (click)="cancelMessage()"
                class="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-400 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .communication-channel {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .communication-channel:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }
    
    input, textarea {
      transition: all 0.2s ease;
    }
    
    input:focus, textarea:focus {
      transform: scale(1.02);
    }
    
    button {
      transition: all 0.2s ease;
    }
    
    button:hover {
      transform: translateY(-1px);
    }
    
    .communication-channel button:hover {
      transform: scale(1.05);
    }
  `]
})
export class RoleCommunicationComponent implements OnInit {
  @Input() currentRole: string = 'Staff';
  @Input() currentUser: Staff | null = null;
  
  messages: Message[] = [];
  showMessageModal = false;
  selectedChannel = '';
  newMessage = '';
  isUrgent = false;
  adminMessage = '';

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadMessages();
  }

  loadMessages() {
    // Mock messages - in real app, this would come from API
    this.messages = [
      {
        id: '1',
        sender: 'Dr. Smith',
        content: 'Need consultation on cardiac case in ER',
        timestamp: new Date(),
        role: 'Doctor',
        isUrgent: true
      },
      {
        id: '2',
        sender: 'Nurse Johnson',
        content: 'Patient in Room 302 needs attention',
        timestamp: new Date(Date.now() - 300000),
        role: 'Nurse',
        isUrgent: false
      },
      {
        id: '3',
        sender: 'Admin Team',
        content: 'New protocol update for COVID-19 screening',
        timestamp: new Date(Date.now() - 600000),
        role: 'General',
        isUrgent: false
      }
    ];
  }

  getMessagesByRole(role: string): Message[] {
    return this.messages.filter(msg => msg.role === role).slice(-3);
  }

  sendMessage(channel: string) {
    this.selectedChannel = channel;
    this.showMessageModal = true;
  }

  submitMessage() {
    if (this.newMessage.trim() && this.currentUser) {
      const message: Message = {
        id: Date.now().toString(),
        sender: this.currentUser.name,
        content: this.newMessage,
        timestamp: new Date(),
        role: this.selectedChannel,
        isUrgent: this.isUrgent
      };
      
      this.messages.unshift(message);
      this.cancelMessage();
    }
  }

  sendAdminAnnouncement() {
    if (this.adminMessage.trim() && this.currentUser) {
      const message: Message = {
        id: Date.now().toString(),
        sender: this.currentUser.name,
        content: this.adminMessage,
        timestamp: new Date(),
        role: 'General',
        isUrgent: false
      };
      
      this.messages.unshift(message);
      this.adminMessage = '';
    }
  }

  cancelMessage() {
    this.showMessageModal = false;
    this.selectedChannel = '';
    this.newMessage = '';
    this.isUrgent = false;
  }
}
