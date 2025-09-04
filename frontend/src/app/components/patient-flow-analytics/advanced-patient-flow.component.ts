import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';
import { NgChartsModule, BaseChartDirective } from 'ng2-charts';
import { ApiService, AnalyticsSummary, HourlyArrival, TriageDistribution } from '../../services/api.service';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-advanced-patient-flow',
  standalone: true,
  imports: [CommonModule, FormsModule, NgChartsModule],
  template: `
    <div class="bg-white/90 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg">
      <!-- Enhanced Header with AI Insights -->
      <div class="mb-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Advanced Patient Flow Analytics
            </h2>
            <p class="text-gray-600 mt-2">AI-powered insights into patient movement, bottlenecks, and optimization opportunities</p>
          </div>
          
          <div class="flex items-center space-x-3">
            <div class="relative">
              <select 
                [(ngModel)]="selectedTimeRange" 
                (change)="onTimeRangeChange()"
                class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white">
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
              </select>
            </div>
            
            <button 
              (click)="refreshData()"
              class="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 flex items-center space-x-2 shadow-lg">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <!-- AI Insights Banner -->
        <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
              </svg>
            </div>
            <div>
              <h3 class="font-semibold text-blue-900">AI Insights</h3>
              <p class="text-sm text-blue-700">
                {{ aiInsight || 'Analyzing patient flow patterns...' }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Enhanced Metrics Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white transform hover:scale-105 transition-all duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Total Patients</p>
              <p class="text-3xl font-bold">{{ analytics?.total_patients || 0 }}</p>
              <p class="text-xs opacity-75 mt-1">+{{ patientGrowthRate }}% from last period</p>
            </div>
            <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-4 text-white transform hover:scale-105 transition-all duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Critical Cases</p>
              <p class="text-3xl font-bold">{{ analytics?.critical_patients || 0 }}</p>
              <p class="text-xs opacity-75 mt-1">{{ criticalWaitTime }}m avg wait</p>
            </div>
            <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white transform hover:scale-105 transition-all duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Efficiency Score</p>
              <p class="text-3xl font-bold">{{ efficiencyScore }}%</p>
              <p class="text-xs opacity-75 mt-1">{{ efficiencyTrend }}</p>
            </div>
            <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white transform hover:scale-105 transition-all duration-300">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm opacity-90">Bottleneck Alert</p>
              <p class="text-3xl font-bold">{{ bottleneckLevel }}</p>
              <p class="text-xs opacity-75 mt-1">{{ bottleneckMessage }}</p>
            </div>
            <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Advanced Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <!-- Patient Flow Sankey-like Visualization -->
        <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
            </svg>
            Patient Flow Journey
          </h3>
          <div class="h-80">
            <canvas baseChart
              [data]="flowJourneyChartData"
              [options]="flowJourneyChartOptions"
              [type]="flowJourneyChartType">
            </canvas>
          </div>
        </div>

        <!-- Real-time Arrival Heatmap -->
        <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
            Arrival Pattern Heatmap
          </h3>
          <div class="h-80">
            <canvas baseChart
              [data]="heatmapChartData"
              [options]="heatmapChartOptions"
              [type]="heatmapChartType">
            </canvas>
          </div>
        </div>

        <!-- Triage Efficiency Analysis -->
        <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 012 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2z"/>
            </svg>
            Triage Efficiency by Level
          </h3>
          <div class="h-80">
            <canvas baseChart
              [data]="triageEfficiencyChartData"
              [options]="triageEfficiencyChartOptions"
              [type]="triageEfficiencyChartType">
            </canvas>
          </div>
        </div>

        <!-- Predictive Analytics -->
        <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg class="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
            </svg>
            Predictive Patient Volume
          </h3>
          <div class="h-80">
            <canvas baseChart
              [data]="predictiveChartData"
              [options]="predictiveChartOptions"
              [type]="predictiveChartType">
            </canvas>
          </div>
        </div>
      </div>

      <!-- Real-time Flow Status -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <!-- Current Flow Status -->
        <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
          <h4 class="font-semibold text-blue-900 mb-3">Current Flow Status</h4>
          <div class="space-y-2">
            <div class="flex justify-between items-center">
              <span class="text-sm text-blue-700">Arrival Rate:</span>
              <span class="font-medium text-blue-900">{{ currentArrivalRate }}/hr</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-blue-700">Processing Rate:</span>
              <span class="font-medium text-blue-900">{{ currentProcessingRate }}/hr</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-blue-700">Queue Length:</span>
              <span class="font-medium text-blue-900">{{ currentQueueLength }}</span>
            </div>
          </div>
        </div>

        <!-- Bottleneck Analysis -->
        <div class="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-4 border border-red-200">
          <h4 class="font-semibold text-red-900 mb-3">Bottleneck Analysis</h4>
          <div class="space-y-2">
            <div class="flex justify-between items-center">
              <span class="text-sm text-red-700">Primary:</span>
              <span class="font-medium text-red-900">{{ primaryBottleneck }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-red-700">Wait Time:</span>
              <span class="font-medium text-red-900">{{ bottleneckWaitTime }}m</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-sm text-red-700">Impact:</span>
              <span class="font-medium text-red-900">{{ bottleneckImpact }}</span>
            </div>
          </div>
        </div>

        <!-- Optimization Recommendations -->
        <div class="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
          <h4 class="font-semibold text-green-900 mb-3">AI Recommendations</h4>
          <div class="space-y-2">
            <div class="text-sm text-green-700">
              <span class="font-medium">Staffing:</span> {{ staffingRecommendation }}
            </div>
            <div class="text-sm text-green-700">
              <span class="font-medium">Process:</span> {{ processRecommendation }}
            </div>
            <div class="text-sm text-green-700">
              <span class="font-medium">Priority:</span> {{ priorityRecommendation }}
            </div>
          </div>
        </div>
      </div>

      <!-- Live Updates Footer -->
      <div class="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-4 border border-gray-200">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span class="text-sm font-medium text-gray-700">Live Analytics Dashboard</span>
            <span class="text-xs text-gray-500">Auto-refresh every 30s</span>
          </div>
          <div class="text-right">
            <div class="text-xs text-gray-500">Last updated</div>
            <div class="text-sm font-medium text-gray-700">{{ lastUpdateTime | date:'HH:mm:ss' }}</div>
          </div>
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
export class AdvancedPatientFlowComponent implements OnInit, AfterViewInit, OnDestroy {
  // Chart references removed - ng2-charts handles updates automatically

  analytics?: AnalyticsSummary;
  hourlyArrivals: HourlyArrival[] = [];
  triageDistribution: TriageDistribution[] = [];
  
  selectedTimeRange = '24h';
  lastUpdateTime = new Date();
  private refreshInterval?: any;

  // AI Insights
  aiInsight = 'Patient flow is currently optimized with minimal bottlenecks detected.';
  patientGrowthRate = 12;
  criticalWaitTime = 8;
  efficiencyScore = 87;
  efficiencyTrend = '+5% from last week';
  bottleneckLevel = 'Low';
  bottleneckMessage = 'Normal flow';

  // Real-time metrics
  currentArrivalRate = 15;
  currentProcessingRate = 18;
  currentQueueLength = 23;
  primaryBottleneck = 'Triage Assessment';
  bottleneckWaitTime = 12;
  bottleneckImpact = 'Medium';
  staffingRecommendation = 'Maintain current levels';
  processRecommendation = 'Optimize triage workflow';
  priorityRecommendation = 'Focus on critical cases';

  // Chart configurations
  flowJourneyChartType: ChartType = 'bar';
  heatmapChartType: ChartType = 'line';
  triageEfficiencyChartType: ChartType = 'radar';
  predictiveChartType: ChartType = 'line';

  flowJourneyChartData: ChartConfiguration['data'] = {
    labels: ['Arrival', 'Registration', 'Triage', 'Assessment', 'Treatment', 'Discharge'],
    datasets: [{
      data: [100, 95, 88, 82, 75, 68],
      label: 'Patient Count',
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(139, 92, 246, 0.8)',
        'rgba(236, 72, 153, 0.8)',
        'rgba(34, 197, 94, 0.8)'
      ],
      borderColor: [
        '#3b82f6',
        '#10b981',
        '#f59e0b',
        '#8b5cf6',
        '#ec4899',
        '#22c55e'
      ],
      borderWidth: 2
    }]
  };

  heatmapChartData: ChartConfiguration['data'] = {
    labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    datasets: [{
      data: [5, 3, 18, 25, 22, 12],
      label: 'Patient Arrivals',
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  triageEfficiencyChartData: ChartConfiguration['data'] = {
    labels: ['Speed', 'Accuracy', 'Resource Use', 'Patient Satisfaction', 'Staff Efficiency'],
    datasets: [{
      data: [85, 92, 78, 88, 90],
      label: 'Current Performance',
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: '#3b82f6',
      borderWidth: 2,
      pointBackgroundColor: '#3b82f6',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2
    }, {
      data: [90, 95, 85, 92, 93],
      label: 'Target Performance',
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      borderColor: '#10b981',
      borderWidth: 2,
      pointBackgroundColor: '#10b981',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2
    }]
  };

  predictiveChartData: ChartConfiguration['data'] = {
    labels: ['Now', '+1h', '+2h', '+3h', '+4h', '+5h', '+6h'],
    datasets: [{
      data: [25, 28, 32, 35, 38, 42, 45],
      label: 'Predicted Volume',
      borderColor: '#8b5cf6',
      backgroundColor: 'rgba(139, 92, 246, 0.1)',
      tension: 0.4,
      fill: true,
      borderDash: [5, 5]
    }, {
      data: [25, 26, 27, 28, 29, 30, 31],
      label: 'Current Trend',
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      tension: 0.4,
      fill: false
    }]
  };

  // Chart options
  flowJourneyChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Patients: ${context.parsed.y}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      },
      x: {
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      }
    }
  };

  heatmapChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      },
      x: {
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      }
    }
  };

  triageEfficiencyChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' }
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      }
    }
  };

  predictiveChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      },
      x: {
        grid: { color: 'rgba(0, 0, 0, 0.1)' }
      }
    }
  };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadAnalyticsData();
    this.startAutoRefresh();
    this.generateAIInsights();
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
    this.apiService.getAnalyticsSummary().subscribe({
      next: (data) => {
        this.analytics = data;
        this.lastUpdateTime = new Date();
        this.updateCharts();
        this.updateRealTimeMetrics();
      },
      error: (error) => {
        console.error('Failed to load analytics summary:', error);
      }
    });

    this.apiService.getHourlyArrival().subscribe({
      next: (data) => {
        this.hourlyArrivals = data;
      },
      error: (error) => {
        console.error('Failed to load hourly arrivals:', error);
      }
    });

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
    // Update charts with real data
    if (this.analytics) {
      this.flowJourneyChartData.datasets[0].data = [
        this.analytics.total_patients,
        Math.floor(this.analytics.total_patients * 0.95),
        Math.floor(this.analytics.total_patients * 0.88),
        Math.floor(this.analytics.total_patients * 0.82),
        Math.floor(this.analytics.total_patients * 0.75),
        Math.floor(this.analytics.total_patients * 0.68)
      ];
    }

    // Charts will automatically update when data changes
  }

  updateRealTimeMetrics() {
    // Simulate real-time updates
    this.currentArrivalRate = Math.floor(Math.random() * 10) + 10;
    this.currentProcessingRate = this.currentArrivalRate + Math.floor(Math.random() * 5);
    this.currentQueueLength = Math.max(0, this.currentQueueLength + (this.currentArrivalRate - this.currentProcessingRate));
  }

  generateAIInsights() {
    // Generate contextual AI insights based on data
    if (this.analytics) {
      if (this.analytics.critical_patients > 5) {
        this.aiInsight = 'High critical case volume detected. Consider activating emergency protocols.';
        this.bottleneckLevel = 'High';
        this.bottleneckMessage = 'Critical care capacity';
      } else if (this.analytics.average_wait_time > 30) {
        this.aiInsight = 'Wait times are elevated. Review triage efficiency and staffing levels.';
        this.bottleneckLevel = 'Medium';
        this.bottleneckMessage = 'Processing delays';
      } else {
        this.aiInsight = 'Patient flow is optimized with minimal bottlenecks. Maintain current protocols.';
        this.bottleneckLevel = 'Low';
        this.bottleneckMessage = 'Normal flow';
      }
    }
  }

  onTimeRangeChange() {
    this.loadAnalyticsData();
  }

  refreshData() {
    this.loadAnalyticsData();
  }

  startAutoRefresh() {
    this.refreshInterval = setInterval(() => {
      this.loadAnalyticsData();
      this.updateRealTimeMetrics();
    }, 30000);
  }
}

