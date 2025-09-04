import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, AnalyticsSummary, Staff, StaffPortalStats } from '../services/api.service';
import { StaffManagementComponent } from '../components/staff-management/staff-management.component';
import { RoleCommunicationComponent } from '../components/role-communication/role-communication.component';
import { AdvancedPatientFlowComponent } from '../components/patient-flow-analytics/advanced-patient-flow.component';
import { AnimationService } from '../services/animation.service';
import { HeaderComponent, NavigationComponent, StatsCardComponent, LoadingComponent, ErrorComponent } from '../shared/components';

@Component({
  selector: 'app-enhanced-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, StaffManagementComponent, RoleCommunicationComponent, AdvancedPatientFlowComponent, HeaderComponent, NavigationComponent, StatsCardComponent, LoadingComponent, ErrorComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <!-- Enhanced Header -->
      <app-header 
        title="MedAssist Admin" 
        subtitle="AI-Powered Healthcare Management"
        userInitial="A">
      </app-header>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-6 py-8">
        <!-- Loading State -->
        <app-loading 
          *ngIf="isLoading"
          message="Loading Dashboard..."
          subtitle="Please wait while we load your healthcare analytics">
        </app-loading>

        <!-- Error State -->
        <app-error 
          *ngIf="hasError && !isLoading"
          title="Failed to Load Dashboard"
          message="There was an error loading the dashboard data. Please try refreshing the page."
          retryText="Retry"
          (onRetry)="ngOnInit()">
        </app-error>

        <!-- Dashboard Content -->
        <div *ngIf="!isLoading && !hasError" class="space-y-8">
                  <!-- Quick Stats Cards -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            <app-stats-card
              title="Total Patients"
              [value]="analytics?.total_patients || 0"
              subtitle="+12% from last week"
              trend="up"
              iconPath="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              iconBgColor="bg-gradient-to-r from-blue-500 to-blue-600">
            </app-stats-card>

            <app-stats-card
              title="Critical Cases"
              [value]="analytics?.critical_patients || 0"
              subtitle="Requires immediate attention"
              iconPath="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
              iconBgColor="bg-gradient-to-r from-red-500 to-red-600"
              valueColor="text-red-600"
              subtitleColor="text-red-600">
            </app-stats-card>

            <app-stats-card
              title="Staff Active"
              [value]="staffStats?.active_staff || 0"
              subtitle="+5% from last hour"
              trend="up"
              iconPath="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              iconBgColor="bg-gradient-to-r from-green-500 to-green-600"
              valueColor="text-green-600"
              subtitleColor="text-green-600">
            </app-stats-card>

            <app-stats-card
              title="AI Accuracy"
              value="99.9%"
              subtitle="Machine Learning powered"
              iconPath="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              iconBgColor="bg-gradient-to-r from-purple-500 to-purple-600"
              valueColor="text-purple-600"
              subtitleColor="text-purple-600">
            </app-stats-card>
        </div>

        <!-- Enhanced Navigation Tabs -->
          <app-navigation
            [tabs]="tabs"
            [activeTab]="activeTab"
            (tabChange)="onTabChange($event)">
          </app-navigation>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Advanced Analytics Tab -->
          <div *ngIf="activeTab === 'advanced-analytics'" class="space-y-8">
            <app-advanced-patient-flow></app-advanced-patient-flow>
          </div>

          <!-- Staff Management Tab -->
          <div *ngIf="activeTab === 'staff'" class="space-y-8">
            <app-staff-management></app-staff-management>
          </div>

                      <!-- Communication Hub Tab -->
            <div *ngIf="activeTab === 'communication'" class="space-y-8">
              <app-role-communication [currentRole]="'Admin'" [currentUser]="currentUser"></app-role-communication>
            </div>
        </div>
        </div> <!-- End Dashboard Content -->
      </main>
    </div>
  `,
  styleUrls: ['./enhanced-admin-dashboard.component.scss']
})
export class EnhancedAdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('dashboardContent', { static: false }) dashboardContent!: ElementRef;
  
  activeTab: 'advanced-analytics' | 'staff' | 'communication' = 'advanced-analytics';
  analytics?: AnalyticsSummary;
  staffStats?: StaffPortalStats;
  currentUser: Staff | null = null;
  isLoading = true;
  hasError = false;

  tabs = [
    { id: 'advanced-analytics' as const, name: 'Advanced Analytics', icon: 'w-5 h-5 text-indigo-600' },
    { id: 'staff' as const, name: 'Staff Management', icon: 'w-5 h-5 text-green-600' },
    { id: 'communication' as const, name: 'Communication Hub', icon: 'w-5 h-5 text-purple-600' }
  ];

  constructor(
    private apiService: ApiService,
    private router: Router,
    private animationService: AnimationService
  ) {}

  ngOnInit() {
    this.loadAnalytics();
    this.loadStaff();
    this.loadStaffStats();
    this.setCurrentUser();
  }

  ngAfterViewInit() {
    // Animations will be triggered after data loads in checkLoadingComplete()
  }

  private initAnimations() {
    // Animate stat cards on load
    this.animationService.fadeInUp('.stat-card', {
      duration: 0.8,
      stagger: 0.1,
      y: 50
    });

    // Animate tab content
    this.animationService.fadeInUp('.tab-content', {
      duration: 0.6,
      y: 30
    });
  }

  onTabChange(tabId: string) {
    if (tabId === 'advanced-analytics' || tabId === 'staff' || tabId === 'communication') {
      this.activeTab = tabId as 'advanced-analytics' | 'staff' | 'communication';
      
      // Animate tab change
      this.animationService.animateTabChange('.tab-content', {
          duration: 0.4,
        y: 20
        });
    }
  }

  private loadAnalytics() {
    this.apiService.getAnalyticsSummary().subscribe({
      next: (data) => {
        this.analytics = data;
        this.checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading analytics:', error);
        this.hasError = true;
        this.checkLoadingComplete();
      }
    });
  }

  private loadStaff() {
    this.apiService.getStaff().subscribe({
      next: (data) => {
        this.checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading staff:', error);
        this.hasError = true;
        this.checkLoadingComplete();
      }
    });
  }

  private loadStaffStats() {
    this.apiService.getStaffPortalStats().subscribe({
      next: (data) => {
        this.staffStats = data;
        this.checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading staff stats:', error);
        this.hasError = true;
        this.checkLoadingComplete();
      }
    });
  }

  private setCurrentUser() {
    // Mock current user - in real app, this would come from authentication service
    this.currentUser = {
      id: 1,
      name: 'Admin User',
      role: 'Administrator',
      email: 'admin@medassist.com',
      is_active: true
    };
  }

  private checkLoadingComplete() {
    // Check if all data has been loaded or if there are errors
    if (this.analytics !== undefined && this.staffStats !== undefined) {
      this.isLoading = false;
      // Trigger animations after data is loaded
      setTimeout(() => {
        this.initAnimations();
      }, 100);
    }
  }
}
