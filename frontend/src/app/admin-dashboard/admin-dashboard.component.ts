import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, AnalyticsSummary, HourlyArrival, TriageDistribution, PerformanceMetrics, AIInsights, Staff, StaffPerformance, StaffSchedule, StaffPortalStats } from '../services/api.service';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { StaffCommunicationComponent } from '../components/staff-communication/staff-communication.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule, StaffCommunicationComponent],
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
              <h1 class="text-3xl font-bold text-gray-900">Admin Analytics Dashboard</h1>
            </div>
            <div class="flex space-x-4">
              <button 
                (click)="onTabChange('analytics')"
                [class]="activeTab === 'analytics' ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-700'"
                class="px-4 py-2 rounded-md font-medium transition-colors">
                Analytics
              </button>
              <button 
                (click)="onTabChange('staff')"
                [class]="activeTab === 'staff' ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-700'"
                class="px-4 py-2 rounded-md font-medium transition-colors">
                Medical Staff Portal
              </button>
              <button 
                (click)="onTabChange('communication')"
                [class]="activeTab === 'communication' ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-700'"
                class="px-4 py-2 rounded-md font-medium transition-colors">
                Communication Hub
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Unified Overview -->
      <div class="bg-gradient-to-r from-blue-50 to-purple-50 border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="text-center">
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Integrated Healthcare Analytics & Staff Management</h2>
            <p class="text-gray-600">Real-time correlation between staff performance and patient outcomes</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div class="bg-white p-4 rounded-lg shadow-sm text-center">
              <div class="text-2xl font-bold text-blue-600">{{ summary.total_patients || 0 }}</div>
              <p class="text-sm text-gray-600">Total Patients</p>
            </div>
            <div class="bg-white p-4 rounded-lg shadow-sm text-center">
              <div class="text-2xl font-bold text-green-600">{{ staffStats.active_staff || 0 }}</div>
              <p class="text-sm text-gray-600">Active Staff</p>
            </div>
            <div class="bg-white p-4 rounded-lg shadow-sm text-center">
              <div class="text-2xl font-bold text-purple-600">{{ getStaffEfficiencyScore() }}%</div>
              <p class="text-sm text-gray-600">Staff Efficiency</p>
            </div>
            <div class="bg-white p-4 rounded-lg shadow-sm text-center">
              <div class="text-2xl font-bold text-orange-600">{{ summary.average_wait_time || 0 }}m</div>
              <p class="text-sm text-gray-600">Avg Wait Time</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Analytics Tab -->
      <div *ngIf="activeTab === 'analytics'" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Top Metrics -->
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
                    <dd class="text-sm text-green-600">+{{ summary.total_patients || 0 }} from yesterday</dd>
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
                    <dd class="text-lg font-medium text-gray-900">{{ summary.average_wait_time || 0 }}m</dd>
                    <dd class="text-sm text-red-600">+2.5m vs target</dd>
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
                    <dt class="text-sm font-medium text-gray-500 truncate">Critical Cases</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ summary.critical_patients || 0 }}</dd>
                    <dd class="text-sm text-gray-600">Require immediate attention</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">AI Analysis Rate</dt>
                    <dd class="text-lg font-medium text-gray-900">98%</dd>
                    <dd class="text-sm text-green-600">+2% from last week</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Charts Section -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Patient Arrival Chart -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Patient Arrival (Hourly)</h3>
            <div class="h-64">
              <canvas baseChart
                [data]="hourlyChartData"
                [type]="'bar'"
                [options]="hourlyChartOptions">
              </canvas>
            </div>
          </div>

          <!-- Triage Distribution Chart -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Triage Distribution</h3>
            <div class="h-64">
              <canvas baseChart
                [data]="triageChartData"
                [type]="'pie'"
                [options]="triageChartOptions">
              </canvas>
            </div>
          </div>
        </div>

        <!-- Staff Performance Correlation Chart -->
        <div class="bg-white p-6 rounded-lg shadow mb-8">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Staff Performance vs Patient Outcomes</h3>
          <div class="h-64">
            <canvas baseChart
              [data]="staffCorrelationChartData"
              [type]="'line'"
              [options]="staffCorrelationChartOptions">
            </canvas>
          </div>
        </div>

        <!-- Performance Panels -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Wait Time by Category -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Wait Time by Triage Category</h3>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Critical</span>
                <span class="text-sm text-red-600 font-semibold">{{ (performance.wait_time_by_category && performance.wait_time_by_category['critical']) || 0 }}m</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Urgent</span>
                <span class="text-sm text-orange-600 font-semibold">{{ (performance.wait_time_by_category && performance.wait_time_by_category['urgent']) || 0 }}m</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Standard</span>
                <span class="text-sm text-yellow-600 font-semibold">{{ (performance.wait_time_by_category && performance.wait_time_by_category['standard']) || 0 }}m</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-sm font-medium text-gray-600">Non-Urgent</span>
                <span class="text-sm text-green-600 font-semibold">{{ (performance.wait_time_by_category && performance.wait_time_by_category['non_urgent']) || 0 }}m</span>
              </div>
            </div>
          </div>

          <!-- Staff Utilization -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Staff Utilization</h3>
            <div class="text-center">
              <div class="text-3xl font-bold text-blue-600">{{ performance.staff_utilization || 0 }}%</div>
              <p class="text-sm text-gray-500 mt-2">Current utilization rate</p>
            </div>
            <div class="mt-4">
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div class="bg-blue-600 h-2 rounded-full" [style.width.%]="performance.staff_utilization || 0"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- AI Insights & Predictions -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-medium text-gray-900 mb-4">AI Insights & Predictions</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ aiInsights.predicted_peak_time || 'N/A' }}</div>
              <p class="text-sm text-gray-500">Predicted Peak Time</p>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ aiInsights.bed_demand_prediction || 0 }}</div>
              <p class="text-sm text-gray-500">Bed Demand</p>
            </div>
            <div class="col-span-2">
              <h4 class="text-sm font-medium text-gray-900 mb-2">Staffing Recommendations</h4>
              <ul class="text-sm text-gray-600 space-y-1">
                <li *ngFor="let rec of aiInsights.staffing_recommendations">{{ rec }}</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Staff Performance Impact on Analytics -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Staff Performance Impact on Patient Outcomes</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="text-center p-4 bg-blue-50 rounded-lg">
              <div class="text-2xl font-bold text-blue-600">{{ getStaffEfficiencyScore() }}%</div>
              <p class="text-sm text-gray-600">Staff Efficiency Score</p>
              <p class="text-xs text-gray-500 mt-1">Based on response time & accuracy</p>
            </div>
            <div class="text-center p-4 bg-green-50 rounded-lg">
              <div class="text-2xl font-bold text-green-600">{{ getPatientSatisfactionScore() }}%</div>
              <p class="text-sm text-gray-600">Patient Satisfaction</p>
              <p class="text-xs text-gray-500 mt-1">Correlated with wait times</p>
            </div>
            <div class="text-center p-4 bg-purple-50 rounded-lg">
              <div class="text-2xl font-bold text-purple-600">{{ getResourceUtilizationScore() }}%</div>
              <p class="text-sm text-gray-600">Resource Utilization</p>
              <p class="text-xs text-gray-500 mt-1">Staff vs. patient load</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Medical Staff Portal Tab -->
      <div *ngIf="activeTab === 'staff'" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Staff Portal Header -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">Medical Staff Portal</h2>
          <p class="text-gray-600">Manage medical staff, monitor performance, and optimize resource allocation</p>
        </div>

        <!-- Staff Overview Metrics -->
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
                    <dt class="text-sm font-medium text-gray-500 truncate">Total Staff</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ staffStats.total_staff || 0 }}</dd>
                    <dd class="text-sm text-green-600">{{ staffStats.active_staff || 0 }} active</dd>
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
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Doctors on Duty</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ staffStats.doctors_on_duty || 0 }}</dd>
                    <dd class="text-sm text-blue-600">Currently available</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Nurses on Duty</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ staffStats.nurses_on_duty || 0 }}</dd>
                    <dd class="text-sm text-purple-600">Currently available</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-orange-500 rounded-md flex items-center justify-center">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Avg Response Time</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ staffStats.average_response_time || 0 }}m</dd>
                    <dd class="text-sm text-orange-600">Target: <5 minutes</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Staff Management Actions -->
        <div class="bg-white p-6 rounded-lg shadow mb-8">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-medium text-gray-900">Staff Management</h3>
            <button 
              (click)="showAddStaffModal = true"
              class="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors">
              Add New Staff
            </button>
          </div>
          
          <!-- Staff List -->
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr *ngFor="let staffMember of staffList">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">{{ staffMember.name }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span [class]="getRoleBadgeClass(staffMember.role)" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                      {{ staffMember.role | titlecase }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ staffMember.email }}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span [class]="staffMember.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" 
                          class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                      {{ staffMember.is_active ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button 
                      (click)="editStaff(staffMember)"
                      class="text-primary-600 hover:text-primary-900 mr-3">Edit</button>
                    <button 
                      (click)="deactivateStaff(staffMember.id)"
                      class="text-red-600 hover:text-red-900">Deactivate</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Staff Performance & Schedule -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <!-- Staff Performance -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Staff Performance</h3>
            <div class="space-y-4">
              <div *ngFor="let perf of staffStats.staff_performance?.slice(0, 5)" class="border-b pb-3">
                <div class="flex justify-between items-center mb-2">
                  <span class="text-sm font-medium text-gray-900">{{ perf.staff_name }}</span>
                  <span [class]="getRoleBadgeClass(perf.role)" class="px-2 text-xs font-semibold rounded-full">
                    {{ perf.role | titlecase }}
                  </span>
                </div>
                <div class="grid grid-cols-3 gap-2 text-xs text-gray-600">
                  <div>Patients: {{ perf.patients_handled }}</div>
                  <div>Response: {{ perf.average_response_time }}m</div>
                  <div>Accuracy: {{ perf.triage_accuracy }}%</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Current Schedule -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Current Schedule</h3>
            <div class="space-y-3">
              <div *ngFor="let schedule of staffSchedule?.slice(0, 5)" class="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ schedule.staff_name }}</div>
                  <div class="text-xs text-gray-500">{{ schedule.role | titlecase }}</div>
                </div>
                <div class="text-right">
                  <div [class]="getStatusBadgeClass(schedule.current_status)" class="px-2 text-xs font-semibold rounded-full mb-1">
                    {{ schedule.current_status | titlecase }}
                  </div>
                  <div class="text-xs text-gray-500">{{ schedule.assigned_patients }} patients</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Critical Cases Handling -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Critical Cases Handling</h3>
          <div class="text-center">
            <div class="text-4xl font-bold text-red-600 mb-2">{{ staffStats.critical_case_handling || 0 }}</div>
            <p class="text-gray-600">Critical cases currently being handled</p>
            <div class="mt-4">
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="bg-red-600 h-3 rounded-full" [style.width.%]="getCriticalCasePercentage()"></div>
              </div>
              <p class="text-xs text-gray-500 mt-2">Capacity utilization</p>
            </div>
          </div>
        </div>

        <!-- Staff Performance Analytics Summary -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h3 class="text-lg font-medium text-gray-900 mb-4">Staff Performance Analytics Summary</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="text-center p-3 bg-blue-50 rounded">
              <div class="text-lg font-semibold text-blue-600">{{ getStaffEfficiencyScore() }}%</div>
              <p class="text-xs text-gray-600">Efficiency Score</p>
            </div>
            <div class="text-center p-3 bg-green-50 rounded">
              <div class="text-lg font-semibold text-green-600">{{ getPatientSatisfactionScore() }}%</div>
              <p class="text-xs text-gray-600">Patient Satisfaction</p>
            </div>
            <div class="text-center p-3 bg-purple-50 rounded">
              <div class="text-lg font-semibold text-purple-600">{{ getResourceUtilizationScore() }}%</div>
              <p class="text-xs text-gray-600">Resource Utilization</p>
            </div>
            <div class="text-center p-3 bg-orange-50 rounded">
              <div class="text-lg font-semibold text-orange-600">{{ staffStats.staff_utilization || 0 }}%</div>
              <p class="text-xs text-gray-600">Staff Utilization</p>
            </div>
          </div>
          <div class="mt-4 p-3 bg-gray-50 rounded">
            <h4 class="text-sm font-medium text-gray-900 mb-2">Key Insights:</h4>
            <ul class="text-xs text-gray-600 space-y-1">
              <li>• Staff efficiency directly impacts patient wait times</li>
              <li>• Higher triage accuracy reduces critical case complications</li>
              <li>• Optimal staff utilization balances workload and quality</li>
              <li>• Response time improvements correlate with patient satisfaction</li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Communication Hub Tab -->
      <div *ngIf="activeTab === 'communication'" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <app-staff-communication></app-staff-communication>
      </div>

      <!-- Add Staff Modal -->
      <div *ngIf="showAddStaffModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Add New Staff Member</h3>
            <form (ngSubmit)="addNewStaff()" #staffForm="ngForm">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input 
                  [(ngModel)]="newStaff.name" 
                  name="name" 
                  type="text" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
              </div>
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Role</label>
                <select 
                  [(ngModel)]="newStaff.role" 
                  name="role" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">Select Role</option>
                  <option value="doctor">Doctor</option>
                  <option value="nurse">Nurse</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input 
                  [(ngModel)]="newStaff.email" 
                  name="email" 
                  type="email" 
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
              </div>
              <div class="flex justify-end space-x-3">
                <button 
                  type="button"
                  (click)="showAddStaffModal = false"
                  class="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                  Cancel
                </button>
                <button 
                  type="submit"
                  [disabled]="!staffForm.form.valid"
                  class="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50">
                  Add Staff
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
export class AdminDashboardComponent implements OnInit {
  activeTab: 'analytics' | 'staff' | 'communication' = 'analytics';
  
  // Analytics data
  summary: AnalyticsSummary = {} as AnalyticsSummary;
  hourlyData: HourlyArrival[] = [];
  triageData: TriageDistribution[] = [];
  performance: PerformanceMetrics = {} as PerformanceMetrics;
  aiInsights: AIInsights = {} as AIInsights;

  // Staff data
  staffList: Staff[] = [];
  staffStats: StaffPortalStats = {} as StaffPortalStats;
  staffSchedule: StaffSchedule[] = [];
  
  // Modal state
  showAddStaffModal = false;
  newStaff: any = {
    name: '',
    role: '',
    email: '',
    is_active: true
  };

  // Chart configurations
  hourlyChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Patients',
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 1
    }]
  };

  triageChartData: ChartConfiguration<'pie'>['data'] = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',   // Red for Critical
        'rgba(245, 101, 101, 0.8)',  // Orange for Urgent
        'rgba(245, 158, 11, 0.8)',   // Yellow for Standard
        'rgba(34, 197, 94, 0.8)'     // Green for Non-Urgent
      ],
      borderWidth: 1
    }]
  };

  hourlyChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  triageChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  staffCorrelationChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Staff Efficiency',
        data: [85, 88, 92, 87, 90, 85, 82],
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4
      },
      {
        label: 'Patient Wait Time',
        data: [15, 12, 8, 13, 10, 15, 18],
        borderColor: 'rgba(239, 68, 68, 1)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        yAxisID: 'y1'
      }
    ]
  };

  staffCorrelationChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Staff Efficiency (%)'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Wait Time (min)'
        },
        grid: {
          drawOnChartArea: false,
        },
      }
    }
  };

  constructor(private router: Router, private apiService: ApiService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    if (this.activeTab === 'analytics') {
      this.loadAnalyticsData();
    } else if (this.activeTab === 'staff') {
      this.loadStaffData();
    }
  }

  onTabChange(tab: 'analytics' | 'staff' | 'communication') {
    this.activeTab = tab;
    
    // Always load staff data for analytics integration
    this.apiService.getStaffPortalStats().subscribe({
      next: (stats) => {
        this.staffStats = stats;
      },
      error: (error) => {
        console.error('Error loading staff stats:', error);
      }
    });
    
    // Load tab-specific data
    if (tab === 'analytics') {
      this.loadAnalyticsData();
    } else if (tab === 'staff') {
      this.loadStaffData();
    }
    // Communication tab doesn't need additional data loading
  }

  loadAnalyticsData() {
    // Load analytics data with staff integration
    this.apiService.getAnalyticsSummary().subscribe({
      next: (summary) => {
        this.summary = summary;
        console.log('Analytics summary loaded:', summary);
      },
      error: (error) => {
        console.error('Error loading analytics summary:', error);
      }
    });

    this.apiService.getHourlyArrival().subscribe({
      next: (hourly) => {
        this.hourlyData = hourly;
        this.updateHourlyChart();
      },
      error: (error) => {
        console.error('Error loading hourly data:', error);
      }
    });

    this.apiService.getTriageDistribution().subscribe({
      next: (triage) => {
        this.triageData = triage;
        this.updateTriageChart();
      },
      error: (error) => {
        console.error('Error loading triage distribution:', error);
      }
    });

    this.apiService.getPerformanceMetrics().subscribe({
      next: (perf) => {
        this.performance = perf;
      },
      error: (error) => {
        console.error('Error loading performance metrics:', error);
      }
    });

    this.apiService.getAIInsights().subscribe({
      next: (insights) => {
        this.aiInsights = insights;
      },
      error: (error) => {
        console.error('Error loading AI insights:', error);
      }
    });

    // Load staff data for analytics correlation
    this.apiService.getStaffPortalStats().subscribe({
      next: (stats) => {
        this.staffStats = stats;
      },
      error: (error) => {
        console.error('Error loading staff stats for analytics:', error);
      }
    });
  }

  loadStaffData() {
    // Load staff data
    this.apiService.getStaff().subscribe({
      next: (staff) => {
        this.staffList = staff;
      },
      error: (error) => {
        console.error('Error loading staff:', error);
      }
    });

    this.apiService.getStaffPortalStats().subscribe({
      next: (stats) => {
        this.staffStats = stats;
      },
      error: (error) => {
        console.error('Error loading staff stats:', error);
      }
    });

    this.apiService.getStaffSchedule().subscribe({
      next: (schedule) => {
        this.staffSchedule = schedule;
      },
      error: (error) => {
        console.error('Error loading staff schedule:', error);
      }
    });
  }

  updateHourlyChart() {
    this.hourlyChartData.labels = this.hourlyData.map(d => `${d.hour}:00`);
    this.hourlyChartData.datasets[0].data = this.hourlyData.map(d => d.count);
  }

  updateTriageChart() {
    this.triageChartData.labels = this.triageData.map(d => d.level);
    this.triageChartData.datasets[0].data = this.triageData.map(d => d.count);
  }

  // Staff management methods
  addNewStaff() {
    if (!this.newStaff.name || !this.newStaff.role || !this.newStaff.email) {
      alert('Please fill in all required fields');
      return;
    }

    console.log('Adding new staff:', this.newStaff);
    
    this.apiService.createStaff(this.newStaff).subscribe({
      next: (staff) => {
        console.log('Staff added successfully:', staff);
        this.staffList.push(staff);
        this.showAddStaffModal = false;
        this.newStaff = { name: '', role: '', email: '', is_active: true };
        this.loadStaffData(); // Refresh data
        alert('Staff member added successfully!');
      },
      error: (error) => {
        console.error('Error adding staff:', error);
        alert(`Error adding staff: ${error.message || 'Unknown error'}`);
      }
    });
  }

  editStaff(staff: Staff) {
    // Implementation for editing staff
    console.log('Edit staff:', staff);
  }

  deactivateStaff(staffId: number) {
    if (confirm('Are you sure you want to deactivate this staff member?')) {
      this.apiService.deactivateStaff(staffId).subscribe({
        next: () => {
          this.staffList = this.staffList.map(s => 
            s.id === staffId ? { ...s, is_active: false } : s
          );
          this.loadStaffData(); // Refresh data
        },
        error: (error) => {
          console.error('Error deactivating staff:', error);
        }
      });
    }
  }

  // Utility methods
  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'doctor': return 'bg-blue-100 text-blue-800';
      case 'nurse': return 'bg-purple-100 text-purple-800';
      case 'admin': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'on_duty': return 'bg-green-100 text-green-800';
      case 'off_duty': return 'bg-gray-100 text-gray-800';
      case 'break': return 'bg-yellow-100 text-yellow-800';
      case 'emergency_call': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getCriticalCasePercentage(): number {
    const total = this.staffStats.total_staff || 1;
    const critical = this.staffStats.critical_case_handling || 0;
    return Math.min(100, (critical / total) * 100);
  }

  goToLanding() {
    this.router.navigate(['/']);
  }

  // New methods for integrated metrics
  getStaffEfficiencyScore(): number {
    const totalStaff = this.staffStats.total_staff || 1;
    const avgResponseTime = this.staffStats.average_response_time || 0;
    
    // Calculate average triage accuracy from staff performance
    const staffPerformance = this.staffStats.staff_performance || [];
    const avgTriageAccuracy = staffPerformance.length > 0 
      ? staffPerformance.reduce((sum, perf) => sum + perf.triage_accuracy, 0) / staffPerformance.length
      : 95; // Default value

    // Simple weighted average for efficiency
    const efficiency = (avgResponseTime * 0.4) + (avgTriageAccuracy * 0.6);
    return Math.round(efficiency);
  }

  getPatientSatisfactionScore(): number {
    const totalPatients = this.summary.total_patients || 1;
    const avgWaitTime = this.summary.average_wait_time || 0;
    const criticalCases = this.summary.critical_patients || 0;

    // Simple weighted average for satisfaction
    const satisfaction = (avgWaitTime * 0.3) + (criticalCases * 0.7);
    return Math.round(satisfaction);
  }

  getResourceUtilizationScore(): number {
    const totalStaff = this.staffStats.total_staff || 1;
    const totalPatients = this.summary.total_patients || 1;
    const avgResponseTime = this.staffStats.average_response_time || 0;

    // Simple weighted average for resource utilization
    const utilization = (avgResponseTime * 0.5) + (totalPatients / totalStaff * 0.5);
    return Math.round(utilization);
  }
}
