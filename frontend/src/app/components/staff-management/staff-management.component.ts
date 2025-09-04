import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService, Staff, StaffUpdate } from '../../services/api.service';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-xl font-bold text-gray-900">Staff Management Portal</h3>
        <button 
          (click)="showAddStaffModal = true"
          class="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105">
          <span class="flex items-center space-x-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
            </svg>
            <span>Add New Staff</span>
          </span>
        </button>
      </div>

      <!-- Staff List -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let staff of staffList" class="staff-card bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 border border-gray-200/50 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <div class="flex items-center space-x-4 mb-4">
            <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {{ staff.name.charAt(0) }}
            </div>
            <div class="flex-1">
              <h4 class="font-semibold text-gray-900">{{ staff.name }}</h4>
              <p class="text-sm text-gray-600">{{ staff.role }}</p>
              <p class="text-xs text-gray-500">{{ staff.department || 'General' }}</p>
            </div>
          </div>
          
          <div class="space-y-2 mb-4">
            <div class="flex items-center space-x-2">
              <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
              </svg>
              <span class="text-sm text-gray-600">{{ staff.email || 'No email' }}</span>
            </div>
            <div class="flex items-center space-x-2">
              <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
              </svg>
              <span class="text-sm text-gray-600">{{ staff.phone || 'No phone' }}</span>
            </div>
          </div>

          <div class="flex items-center justify-between mb-4">
            <span [class]="staff.is_active ? 'text-green-600' : 'text-red-600'" class="text-sm font-medium">
              {{ staff.is_active ? 'Active' : 'Inactive' }}
            </span>
            <span class="text-xs text-gray-500">{{ staff.shift || 'Flexible' }} Shift</span>
          </div>

          <div class="flex space-x-2">
            <button 
              (click)="editStaff(staff)"
              class="flex-1 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm">
              <span class="flex items-center justify-center space-x-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                </svg>
                <span>Edit</span>
              </span>
            </button>
            <button 
              (click)="toggleStaffStatus(staff)"
              [class]="staff.is_active ? 'text-orange-600 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'"
              class="flex-1 p-2 rounded-lg transition-colors text-sm">
              <span class="flex items-center justify-center space-x-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <span>{{ staff.is_active ? 'Deactivate' : 'Activate' }}</span>
              </span>
            </button>
            <button 
              (click)="deleteStaff(staff)"
              class="flex-1 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm">
              <span class="flex items-center justify-center space-x-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
                <span>Delete</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Add/Edit Staff Modal -->
      <div *ngIf="showAddStaffModal || editingStaff" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div class="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
          <h3 class="text-lg font-bold text-gray-900 mb-4">
            {{ editingStaff ? 'Edit Staff Member' : 'Add New Staff Member' }}
          </h3>
          
          <form [formGroup]="staffForm" (ngSubmit)="saveStaff()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input 
                type="text" 
                formControlName="name"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select 
                formControlName="role"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="">Select Role</option>
                <option value="Doctor">Doctor</option>
                <option value="Nurse">Nurse</option>
                <option value="Technician">Technician</option>
                <option value="Administrator">Administrator</option>
                <option value="Support Staff">Support Staff</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select 
                formControlName="department"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="">Select Department</option>
                <option value="Emergency">Emergency</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="Surgery">Surgery</option>
                <option value="Radiology">Radiology</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Pharmacy">Pharmacy</option>
                <option value="Administration">Administration</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                formControlName="email"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input 
                type="tel" 
                formControlName="phone"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Shift</label>
              <select 
                formControlName="shift"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option value="">Select Shift</option>
                <option value="Morning">Morning (6 AM - 2 PM)</option>
                <option value="Afternoon">Afternoon (2 PM - 10 PM)</option>
                <option value="Night">Night (10 PM - 6 AM)</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
            
            <div class="flex items-center space-x-2">
              <input 
                type="checkbox" 
                formControlName="is_active"
                id="isActive"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500">
              <label for="isActive" class="text-sm font-medium text-gray-700">Active Staff Member</label>
            </div>
            
            <div class="flex space-x-3 pt-4">
              <button 
                type="submit"
                [disabled]="staffForm.invalid"
                class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
                {{ editingStaff ? 'Update' : 'Add' }} Staff
              </button>
              <button 
                type="button"
                (click)="cancelEdit()"
                class="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .staff-card {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .staff-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }
    
    input, select {
      transition: all 0.2s ease;
    }
    
    input:focus, select:focus {
      transform: scale(1.02);
    }
  `]
})
export class StaffManagementComponent implements OnInit {
  staffList: Staff[] = [];
  showAddStaffModal = false;
  editingStaff: Staff | null = null;
  staffForm: FormGroup;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder
  ) {
    this.staffForm = this.fb.group({
      name: ['', Validators.required],
      role: ['', Validators.required],
      department: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      shift: [''],
      is_active: [true]
    });
  }

  ngOnInit() {
    this.loadStaff();
  }

  loadStaff() {
    this.apiService.getStaff().subscribe({
      next: (data) => {
        this.staffList = data;
      },
      error: (error) => {
        console.error('Error loading staff:', error);
      }
    });
  }

  editStaff(staff: Staff) {
    this.editingStaff = staff;
    this.staffForm.patchValue({
      name: staff.name,
      role: staff.role,
      department: staff.department || '',
      email: staff.email || '',
      phone: staff.phone || '',
      shift: staff.shift || '',
      is_active: staff.is_active
    });
    this.showAddStaffModal = true;
  }

  saveStaff() {
    if (this.staffForm.valid) {
      const staffData = this.staffForm.value;
      
      if (this.editingStaff) {
        // Update existing staff
        const updates: StaffUpdate = {
          name: staffData.name,
          role: staffData.role,
          department: staffData.department,
          email: staffData.email,
          phone: staffData.phone,
          shift: staffData.shift,
          is_active: staffData.is_active
        };
        this.apiService.updateStaff(this.editingStaff.id, updates).subscribe({
          next: () => {
            this.loadStaff();
            this.cancelEdit();
          },
          error: (error) => {
            console.error('Error updating staff:', error);
          }
        });
      } else {
        // Add new staff
        this.apiService.createStaff(staffData).subscribe({
          next: () => {
            this.loadStaff();
            this.cancelEdit();
          },
          error: (error: any) => {
            console.error('Error adding staff:', error);
          }
        });
      }
    }
  }

  toggleStaffStatus(staff: Staff) {
    const updates: StaffUpdate = { is_active: !staff.is_active };
    this.apiService.updateStaff(staff.id, updates).subscribe({
      next: () => {
        this.loadStaff();
      },
      error: (error) => {
        console.error('Error updating staff status:', error);
      }
    });
  }

  deleteStaff(staff: Staff) {
    if (confirm(`Are you sure you want to delete ${staff.name}?`)) {
      this.apiService.deleteStaff(staff.id).subscribe({
        next: () => {
          this.loadStaff();
        },
        error: (error: any) => {
          console.error('Error deleting staff:', error);
        }
      });
    }
  }

  cancelEdit() {
    this.showAddStaffModal = false;
    this.editingStaff = null;
    this.staffForm.reset({ is_active: true });
  }
}
