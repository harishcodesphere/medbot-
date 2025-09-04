import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { NgChartsModule, BaseChartDirective } from 'ng2-charts';
import { ApiService, AnalyticsSummary, HourlyArrival, TriageDistribution } from '../../services/api.service';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-patient-flow-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule],
  template: `
    <div class="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Patient Flow Analytics</h2>
          <p class="text-gray-600">Real-time insights into patient movement and triage patterns</p>
        </div>
        
        <!-- Time Range Selector -->
        <div class="flex items-center space-x-3">
          <select 
            [(ngModel)]="selectedTimeRange" 
            (change)="onTimeRangeChange()"
            class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          
          <button 
            (click)="refreshData()"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <!-- Key Metrics Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Total Patients</p>
              <p class="text-2xl font-bold">{{ analytics?.total_patients || 0 }}</p>
            </div>
            <div class="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-4 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Critical Cases</p>
              <p class="text-2xl font-bold">{{ analytics?.critical_patients || 0 }}</p>
            </div>
            <div class="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Avg Wait Time</p>
              <p class="text-2xl font-bold">{{ (analytics?.average_wait_time || 0) | number:'1.0-1' }}m</p>
            </div>
            <div class="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Throughput</p>
              <p class="text-2xl font-bold">{{ calculateThroughput() | number:'1.0-1' }}/hr</p>
            </div>
            <div class="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Patient Arrival Timeline -->
        <div class="bg-white rounded-xl p-4 border border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Patient Arrival Timeline</h3>
          <div class="h-64">
            <canvas baseChart
              [data]="arrivalChartData"
              [options]="arrivalChartOptions"
              [type]="arrivalChartType">
            </canvas>
          </div>
        </div>

        <!-- Triage Distribution -->
        <div class="bg-white rounded-xl p-4 border border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Triage Level Distribution</h3>
          <div class="h-64">
            <canvas baseChart
              [data]="triageChartData"
              [options]="triageChartOptions"
              [type]="triageChartType">
            </canvas>
          </div>
        </div>

        <!-- Wait Time by Category -->
        <div class="bg-white rounded-xl p-4 border border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Wait Time by Triage Level</h3>
          <div class="h-64">
            <canvas baseChart
              [data]="waitTimeChartData"
              [options]="waitTimeChartOptions"
              [type]="waitTimeChartType">
            </canvas>
          </div>
        </div>

        <!-- Patient Flow Sankey -->
        <div class="bg-white rounded-xl p-4 border border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Patient Flow Stages</h3>
          <div class="h-64">
            <canvas baseChart
              [data]="flowChartData"
              [options]="flowChartOptions"
              [type]="flowChartType">
            </canvas>
          </div>
        </div>
      </div>

      <!-- Real-time Updates -->
      <div class="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span class="text-sm font-medium text-gray-700">Live Updates</span>
          </div>
          <span class="text-xs text-gray-500">Last updated: {{ lastUpdateTime | date:'HH:mm:ss' }}</span>
        </div>
        <div class="mt-2 text-sm text-gray-600">
          <span class="font-medium">{{ analytics?.total_patients || 0 }}</span> patients in system • 
          <span class="font-medium">{{ analytics?.critical_patients || 0 }}</span> critical cases • 
          <span class="font-medium">{{ analytics?.urgent_patients || 0 }}</span> urgent cases
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .stat-card {
      transition: all 0.3s ease;
    }
    
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }
  `]
})
export class PatientFlowAnalyticsComponent implements OnInit, AfterViewInit, OnDestroy {
  // Chart references removed - ng2-charts handles updates automatically

  analytics?: AnalyticsSummary;
  hourlyArrivals: HourlyArrival[] = [];
  triageDistribution: TriageDistribution[] = [];
  
  selectedTimeRange = '24h';
  lastUpdateTime = new Date();
  private refreshInterval?: any;

  // Chart configurations
  arrivalChartType: ChartType = 'line';
  triageChartType: ChartType = 'doughnut';
  waitTimeChartType: ChartType = 'bar';
  flowChartType: ChartType = 'bar';

  arrivalChartData: ChartConfiguration['data'] = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Patient Arrivals',
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  triageChartData: ChartConfiguration['data'] = {
    labels: ['Critical', 'Urgent', 'Standard', 'Non-Urgent'],
    datasets: [{
      data: [],
      backgroundColor: [
        '#ef4444',
        '#f59e0b',
        '#3b82f6',
        '#10b981'
      ],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  };

  waitTimeChartData: ChartConfiguration['data'] = {
    labels: ['Critical', 'Urgent', 'Standard', 'Non-Urgent'],
    datasets: [{
      data: [],
      label: 'Wait Time (minutes)',
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)'
      ],
      borderColor: [
        '#ef4444',
        '#f59e0b',
        '#3b82f6',
        '#10b981'
      ],
      borderWidth: 2
    }]
  };

  flowChartData: ChartConfiguration['data'] = {
    labels: ['Arrival', 'Triage', 'Treatment', 'Discharge'],
    datasets: [{
      data: [],
      label: 'Patients',
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(139, 92, 246, 0.8)'
      ],
      borderColor: [
        '#3b82f6',
        '#f59e0b',
        '#10b981',
        '#8b5cf6'
      ],
      borderWidth: 2
    }]
  };

  arrivalChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      }
    }
  };

  triageChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  waitTimeChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      }
    }
  };

  flowChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      }
    }
  };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadAnalyticsData();
    this.startAutoRefresh();
  }

  ngAfterViewInit() {
    this.updateCharts();
  }

  ngOnDestroy() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadAnalyticsData() {
    // Load analytics summary
    this.apiService.getAnalyticsSummary().subscribe({
      next: (data) => {
        this.analytics = data;
        this.lastUpdateTime = new Date();
        this.updateCharts();
      },
      error: (error) => {
        console.error('Failed to load analytics summary:', error);
      }
    });
    
    // Load hourly arrival data
    this.apiService.getHourlyArrival().subscribe({
      next: (data) => {
        this.hourlyArrivals = data;
        this.updateCharts();
      },
      error: (error) => {
        console.error('Failed to load hourly arrivals:', error);
      }
    });
    
    // Load triage distribution
    this.apiService.getTriageDistribution().subscribe({
      next: (data) => {
        this.triageDistribution = data;
      },
      error: (error) => {
        console.error('Failed to load triage distribution:', error);
      }
    });
  }

  updateCharts() {
    // Update arrival chart
    if (this.hourlyArrivals.length > 0) {
      this.arrivalChartData.labels = this.hourlyArrivals.map(h => `${h.hour}:00`);
      this.arrivalChartData.datasets[0].data = this.hourlyArrivals.map(h => h.count);
    }

    // Update triage chart
    if (this.analytics) {
      this.triageChartData.datasets[0].data = [
        this.analytics.critical_patients,
        this.analytics.urgent_patients,
        this.analytics.standard_patients,
        this.analytics.non_urgent_patients
      ];
    }

    // Update wait time chart
    if (this.analytics) {
      this.waitTimeChartData.datasets[0].data = [
        this.analytics.critical_wait_time,
        this.analytics.urgent_wait_time,
        this.analytics.standard_wait_time,
        this.analytics.non_urgent_wait_time
      ];
    }

    // Update flow chart (simulated data for now)
    this.flowChartData.datasets[0].data = [
      this.analytics?.total_patients || 0,
      Math.floor((this.analytics?.total_patients || 0) * 0.8),
      Math.floor((this.analytics?.total_patients || 0) * 0.6),
      Math.floor((this.analytics?.total_patients || 0) * 0.4)
    ];

    // Charts will automatically update when data changes
  }

  updateRealTimeMetrics() {
    // This method is called by the advanced component
    // For now, it's a placeholder since this component doesn't have real-time metrics
  }

  calculateThroughput(): number {
    if (!this.analytics?.total_patients) return 0;
    const hours = this.selectedTimeRange === '24h' ? 24 : 
                  this.selectedTimeRange === '7d' ? 168 : 
                  this.selectedTimeRange === '30d' ? 720 : 2160;
    return this.analytics.total_patients / hours;
  }

  onTimeRangeChange() {
    this.loadAnalyticsData();
  }

  refreshData() {
    this.loadAnalyticsData();
  }

  startAutoRefresh() {
    // Refresh data every 30 seconds
    this.refreshInterval = setInterval(() => {
      this.loadAnalyticsData();
    }, 30000);
  }
}
