import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

declare var gsap: any;

@Component({
  selector: 'app-animated-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
      <!-- Animated Background Elements -->
      <div class="absolute inset-0">
        <div class="absolute top-20 left-20 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div class="absolute bottom-20 right-20 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <!-- Floating Medical Icons -->
      <div class="absolute inset-0 pointer-events-none">
        <div class="floating-icon" style="top: 15%; left: 10%; animation-delay: 0s;">
          <svg class="w-12 h-12 text-blue-300/60" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>
        <div class="floating-icon" style="top: 25%; right: 15%; animation-delay: 1s;">
          <svg class="w-10 h-10 text-purple-300/60" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
        <div class="floating-icon" style="bottom: 30%; left: 20%; animation-delay: 2s;">
          <svg class="w-8 h-8 text-green-300/60" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </div>
      </div>

      <!-- Main Content -->
      <div class="relative z-10 text-center px-6 max-w-6xl mx-auto">
        <!-- Animated Title -->
        <h1 class="hero-title text-6xl md:text-8xl font-bold text-white mb-6 leading-tight">
          <span class="block opacity-0">Med</span>
          <span class="block opacity-0 text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">Assist</span>
        </h1>
        
        <!-- Animated Subtitle -->
        <p class="hero-subtitle text-xl md:text-2xl text-blue-100 mb-8 opacity-0 max-w-3xl mx-auto leading-relaxed">
          AI-Powered Emergency Triage System • Real-time Patient Management • 
          Intelligent Healthcare Analytics
        </p>
        
        <!-- Animated Stats -->
        <div class="hero-stats grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 opacity-0">
          <div class="stat-item text-center">
            <div class="stat-number text-4xl md:text-5xl font-bold text-blue-300 mb-2">99.9%</div>
            <div class="stat-label text-blue-100">Accuracy Rate</div>
          </div>
          <div class="stat-item text-center">
            <div class="stat-number text-4xl md:text-5xl font-bold text-purple-300 mb-2">24/7</div>
            <div class="stat-label text-purple-100">Availability</div>
          </div>
          <div class="stat-item text-center">
            <div class="stat-number text-4xl md:text-5xl font-bold text-green-300 mb-2">5x</div>
            <div class="stat-label text-green-100">Faster Triage</div>
          </div>
        </div>
        
        <!-- Animated CTA Buttons -->
        <div class="hero-cta flex flex-col sm:flex-row gap-4 justify-center items-center opacity-0">
          <button 
            (click)="navigateToTriage()"
            class="cta-primary px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-full text-lg shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
              Get Started
            </span>
          </button>
          
          <button 
            (click)="navigateToDemo()"
            class="cta-secondary px-8 py-4 border-2 border-white/30 text-white font-semibold rounded-full text-lg backdrop-blur-sm hover:bg-white/10 transition-all duration-300 transform hover:scale-105">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Watch Demo
            </span>
          </button>
        </div>
        
        <!-- Scroll Indicator -->
        <div class="scroll-indicator absolute bottom-8 left-1/2 transform -translate-x-1/2 opacity-0">
          <div class="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div class="w-1 h-3 bg-white/60 rounded-full mt-2 animate-bounce"></div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .floating-icon {
      position: absolute;
      animation: float 6s ease-in-out infinite;
    }
    
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(180deg); }
    }
    
    .hero-title span {
      display: inline-block;
      transform: translateY(50px);
    }
    
    .hero-subtitle {
      transform: translateY(30px);
    }
    
    .hero-stats {
      transform: translateY(30px);
    }
    
    .hero-cta {
      transform: translateY(30px);
    }
    
    .scroll-indicator {
      transform: translateY(30px);
    }
    
    .cta-primary {
      background-size: 200% 200%;
      animation: gradient-shift 3s ease infinite;
    }
    
    @keyframes gradient-shift {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }
    
    .stat-item {
      transform: scale(0.8);
    }
  `]
})
export class AnimatedHeroComponent implements OnInit, AfterViewInit {
  @ViewChild('heroTitle', { static: false }) heroTitle!: ElementRef;
  
  constructor(private router: Router) {}

  ngOnInit() {}

  ngAfterViewInit() {
    this.initAnimations();
  }

  private initAnimations() {
    // Staggered title animation
    gsap.to('.hero-title span', {
      duration: 1.2,
      y: 0,
      opacity: 1,
      stagger: 0.3,
      ease: 'power3.out'
    });

    // Subtitle animation
    gsap.to('.hero-subtitle', {
      duration: 1,
      y: 0,
      opacity: 1,
      delay: 0.8,
      ease: 'power3.out'
    });

    // Stats animation
    gsap.to('.hero-stats', {
      duration: 1,
      y: 0,
      opacity: 1,
      delay: 1.2,
      ease: 'power3.out'
    });

    // CTA animation
    gsap.to('.hero-cta', {
      duration: 1,
      y: 0,
      opacity: 1,
      delay: 1.6,
      ease: 'power3.out'
    });

    // Scroll indicator animation
    gsap.to('.scroll-indicator', {
      duration: 1,
      y: 0,
      opacity: 1,
      delay: 2,
      ease: 'power3.out'
    });

    // Stats counter animation
    gsap.to('.stat-item', {
      duration: 0.8,
      scale: 1,
      stagger: 0.2,
      delay: 1.8,
      ease: 'back.out(1.7)'
    });

    // Floating icons animation
    gsap.to('.floating-icon', {
      duration: 2,
      y: -20,
      rotation: 360,
      stagger: 0.5,
      repeat: -1,
      yoyo: true,
      ease: 'power2.inOut'
    });
  }

  navigateToTriage() {
    this.router.navigate(['/triage']);
  }

  navigateToDemo() {
    this.router.navigate(['/admin-dashboard']);
  }
}
