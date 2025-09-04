import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ChatRoom, Message } from '../../services/api.service';

@Component({
  selector: 'app-staff-communication',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-lg p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-900">Staff Communication Hub</h2>
        <button 
          (click)="showCreateRoom = true"
          class="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
          Create New Room
        </button>
      </div>

      <!-- Chat Rooms -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Room List -->
        <div class="lg:col-span-1">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Chat Rooms</h3>
          <div class="space-y-2">
            <div 
              *ngFor="let room of chatRooms"
              (click)="selectRoom(room)"
              [class]="selectedRoom?.id === room.id ? 'bg-primary-100 border-primary-500' : 'bg-gray-50 hover:bg-gray-100'"
              class="p-3 rounded-lg border-2 cursor-pointer transition-colors">
              <div class="font-medium text-gray-900">{{ room.name }}</div>
              <div class="text-sm text-gray-500">{{ room.room_type }}</div>
              <div class="text-xs text-gray-400">{{ room.participants.length }} participants</div>
            </div>
          </div>
        </div>

        <!-- Chat Area -->
        <div class="lg:col-span-2">
          <div *ngIf="selectedRoom" class="h-96 flex flex-col">
            <!-- Chat Header -->
            <div class="bg-gray-50 p-4 rounded-t-lg border-b">
              <h4 class="font-medium text-gray-900">{{ selectedRoom.name }}</h4>
              <p class="text-sm text-gray-500">{{ selectedRoom.room_type }} room</p>
            </div>

            <!-- Messages -->
            <div class="flex-1 overflow-y-auto p-4 space-y-3">
              <div 
                *ngFor="let message of messages"
                [class]="message.staff_id === currentStaffId ? 'ml-auto' : 'mr-auto'"
                class="max-w-xs">
                <div 
                  [class]="message.staff_id === currentStaffId ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-900'"
                  class="p-3 rounded-lg">
                  <div class="text-sm">{{ message.content }}</div>
                  <div class="text-xs opacity-75 mt-1">
                    {{ message.timestamp | date:'shortTime' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Message Input -->
            <div class="p-4 border-t">
              <div class="flex space-x-2">
                <input 
                  [(ngModel)]="newMessage"
                  (keyup.enter)="sendMessage()"
                  placeholder="Type your message..."
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                <button 
                  (click)="sendMessage()"
                  class="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
                  Send
                </button>
              </div>
            </div>
          </div>

          <div *ngIf="!selectedRoom" class="text-center text-gray-500 py-12">
            Select a chat room to start communicating
          </div>
        </div>
      </div>

      <!-- Create Room Modal -->
      <div *ngIf="showCreateRoom" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white p-6 rounded-lg w-96">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Create New Chat Room</h3>
          <form (ngSubmit)="createRoom()" #roomForm="ngForm">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Room Name</label>
              <input 
                [(ngModel)]="newRoom.name" 
                name="name" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
            </div>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <select 
                [(ngModel)]="newRoom.room_type" 
                name="room_type" 
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">Select Type</option>
                <option value="general">General</option>
                <option value="case_specific">Case Specific</option>
                <option value="department">Department</option>
              </select>
            </div>
            <div class="flex justify-end space-x-3">
              <button 
                type="button"
                (click)="showCreateRoom = false"
                class="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                Cancel
              </button>
              <button 
                type="submit"
                [disabled]="!roomForm.form.valid"
                class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50">
                Create Room
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class StaffCommunicationComponent implements OnInit, OnDestroy {
  chatRooms: ChatRoom[] = [];
  selectedRoom: ChatRoom | null = null;
  messages: Message[] = [];
  currentStaffId = 1; // Get from auth service
  
  showCreateRoom = false;
  newRoom: any = {
    name: '',
    room_type: '',
    participants: []
  };
  
  newMessage = '';
  websocket: WebSocket | null = null;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadChatRooms();
  }

  ngOnDestroy() {
    if (this.websocket) {
      this.websocket.close();
    }
  }

  loadChatRooms() {
    this.apiService.getStaffChatRooms(this.currentStaffId).subscribe({
      next: (rooms: ChatRoom[]) => {
        this.chatRooms = rooms;
      },
      error: (error: any) => {
        console.error('Error loading chat rooms:', error);
      }
    });
  }

  selectRoom(room: ChatRoom) {
    this.selectedRoom = room;
    this.loadRoomMessages(room.id);
    this.connectWebSocket(room.id);
  }

  loadRoomMessages(roomId: number) {
    this.apiService.getRoomMessages(roomId).subscribe({
      next: (messages: Message[]) => {
        this.messages = messages;
      },
      error: (error: any) => {
        console.error('Error loading messages:', error);
      }
    });
  }

  connectWebSocket(roomId: number) {
    if (this.websocket) {
      this.websocket.close();
    }

    this.websocket = new WebSocket(`ws://localhost:8000/api/v1/ws/chat/${roomId}/${this.currentStaffId}`);
    
    this.websocket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.messages.push(message);
    };
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedRoom) return;

    const messageData = {
      content: this.newMessage,
      message_type: 'text',
      staff_id: this.currentStaffId
    };

    // Send via API
    this.apiService.sendMessage(this.selectedRoom.id, messageData).subscribe({
      next: (message: Message) => {
        this.messages.push(message);
        this.newMessage = '';
      },
      error: (error: any) => {
        console.error('Error sending message:', error);
        alert('Failed to send message. Please try again.');
      }
    });

    // Also send via WebSocket if available
    if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
      this.websocket.send(JSON.stringify(messageData));
    }
  }

  createRoom() {
    const roomData = {
      name: this.newRoom.name,
      room_type: this.newRoom.room_type,
      participants: [this.currentStaffId] // Send as array, not JSON string
    };

    this.apiService.createChatRoom(roomData).subscribe({
      next: (room: ChatRoom) => {
        this.chatRooms.push(room);
        this.showCreateRoom = false;
        this.newRoom = { name: '', room_type: '', participants: [] };
      },
      error: (error: any) => {
        console.error('Error creating room:', error);
      }
    });
  }
}
