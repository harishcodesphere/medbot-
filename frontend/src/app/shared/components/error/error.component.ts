import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center justify-center min-h-[60vh]">
      <div class="text-center">
        <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/>
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">{{ title || 'An Error Occurred' }}</h3>
        <p class="text-gray-600 mb-4">{{ message || 'Something went wrong. Please try again.' }}</p>
        <button 
          *ngIf="showRetry"
          (click)="onRetry.emit()" 
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          {{ retryText || 'Retry' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    button {
      transition: all 0.2s ease;
    }
    
    button:hover {
      transform: translateY(-1px);
    }
  `]
})
export class ErrorComponent {
  @Input() title?: string;
  @Input() message?: string;
  @Input() showRetry: boolean = true;
  @Input() retryText?: string;
  @Output() onRetry = new EventEmitter<void>();
}
