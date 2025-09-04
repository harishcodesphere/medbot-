import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface NavigationTab {
  id: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-lg">
      <div class="flex space-x-1 p-2">
        <button 
          *ngFor="let tab of tabs" 
          (click)="onTabChange(tab.id)"
          [class]="activeTab === tab.id ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'"
          class="flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105">
          <span class="flex items-center justify-center space-x-2">
            <svg [class]="tab.icon" class="w-5 h-5"></svg>
            <span>{{ tab.name }}</span>
          </span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    button {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    button:hover {
      transform: scale(1.05);
    }
  `]
})
export class NavigationComponent {
  @Input() tabs: NavigationTab[] = [];
  @Input() activeTab: string = '';
  @Output() tabChange = new EventEmitter<string>();

  onTabChange(tabId: string) {
    this.tabChange.emit(tabId);
  }
}
