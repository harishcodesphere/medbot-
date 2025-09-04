import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 h-full">
      <div class="flex items-start justify-between h-full">
        <div class="flex-1 min-h-0">
          <p class="text-sm font-medium text-gray-600 mb-2">{{ title }}</p>
          <p class="text-3xl font-bold mb-2" [class]="valueColor">{{ value }}</p>
          <p *ngIf="subtitle" class="text-sm leading-tight" [class]="subtitleColor">
            <svg *ngIf="trend === 'up'" class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
            </svg>
            <svg *ngIf="trend === 'down'" class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"/>
            </svg>
            {{ subtitle }}
          </p>
        </div>
        <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ml-4" [class]="iconBgColor">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="iconPath"/>
          </svg>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
    
    .stat-card {
      backdrop-filter: blur(20px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    
    .stat-card:hover {
      transform: translateY(-4px);
    }
    
    .stat-card > div {
      height: 100%;
    }
  `]
})
export class StatsCardComponent {
  @Input() title: string = '';
  @Input() value: string | number = '';
  @Input() subtitle?: string;
  @Input() trend?: 'up' | 'down';
  @Input() iconPath: string = '';
  @Input() iconBgColor: string = 'bg-gradient-to-r from-blue-500 to-blue-600';
  @Input() valueColor: string = 'text-gray-900';
  @Input() subtitleColor: string = 'text-green-600';
}
