import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AnimationService } from '../../services/animation.service';

@Component({
  selector: 'app-professional-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-white">
      <!-- Navigation -->
      <nav class="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-gray-200/50">
        <div class="max-w-7xl mx-auto px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <span class="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                MedAssist
              </span>
            </div>
            
            <div class="hidden md:flex items-center space-x-8">
              <a href="#features" class="text-gray-700 hover:text-blue-600 transition-colors">Features</a>
              <a href="#about" class="text-gray-700 hover:text-blue-600 transition-colors">About</a>
              <a href="#contact" class="text-gray-700 hover:text-blue-600 transition-colors">Contact</a>
            </div>
            
            <div class="flex items-center space-x-4">
              <button 
                (click)="navigateToDemo()"
                class="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                Try Demo
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Hero Section -->
      <section class="pt-32 pb-20 bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div class="max-w-7xl mx-auto px-6 text-center">
          <h1 class="hero-title text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
            <span class="block opacity-0">Revolutionizing</span>
            <span class="block opacity-0 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Emergency Care
            </span>
          </h1>
          
          <p class="hero-subtitle text-xl md:text-2xl text-gray-600 mb-12 opacity-0 max-w-4xl mx-auto leading-relaxed">
            AI-powered triage system that reduces wait times by 80%, improves accuracy by 99.9%, 
            and saves countless lives through intelligent patient prioritization.
          </p>
          
          <div class="hero-cta flex flex-col sm:flex-row gap-6 justify-center items-center opacity-0">
            <button 
              (click)="navigateToTriage()"
              class="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl text-lg shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1">
              <span class="flex items-center gap-3">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
                Get Started Now
              </span>
            </button>
            
            <button 
              (click)="navigateToDemo()"
              class="px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl text-lg hover:border-blue-500 hover:text-blue-600 transition-all duration-300 transform hover:scale-105">
              <span class="flex items-center gap-3">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                Watch Demo
              </span>
            </button>
          </div>
        </div>
      </section>

      <!-- Features Section -->
      <section id="features" class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-6">
          <div class="text-center mb-16">
            <h2 class="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Cutting-Edge Features
            </h2>
            <p class="text-xl text-gray-600 max-w-3xl mx-auto">
              Powered by advanced AI and machine learning algorithms to deliver 
              unprecedented accuracy and efficiency in emergency triage.
            </p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <!-- AI Triage -->
            <div class="feature-card bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8 border border-blue-200/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div class="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-bold text-gray-900 mb-4">AI-Powered Triage</h3>
              <p class="text-gray-600 leading-relaxed">
                Advanced machine learning algorithms analyze patient symptoms, vital signs, 
                and medical history to provide instant triage recommendations with 99.9% accuracy.
              </p>
            </div>

            <!-- Real-time Analytics -->
            <div class="feature-card bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-8 border border-purple-200/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-bold text-gray-900 mb-4">Real-time Analytics</h3>
              <p class="text-gray-600 leading-relaxed">
                Comprehensive dashboards provide real-time insights into patient flow, 
                staff performance, and operational efficiency with predictive analytics.
              </p>
            </div>

            <!-- Staff Communication -->
            <div class="feature-card bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-8 border border-green-200/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div class="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-bold text-gray-900 mb-4">Staff Communication Hub</h3>
              <p class="text-gray-600 leading-relaxed">
                Seamless communication between medical staff with real-time chat, 
                file sharing, and case collaboration features.
              </p>
            </div>

            <!-- Patient Chatbot -->
            <div class="feature-card bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-8 border border-orange-200/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div class="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mb-6">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-bold text-gray-900 mb-4">AI Patient Chatbot</h3>
              <p class="text-gray-600 leading-relaxed">
                Intelligent chatbot provides personalized health insights, 
                answers questions, and guides patients through their care journey.
              </p>
            </div>

            <!-- Mobile Responsive -->
            <div class="feature-card bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl p-8 border border-pink-200/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div class="w-16 h-16 bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-bold text-gray-900 mb-4">Mobile First</h3>
              <p class="text-gray-600 leading-relaxed">
                Fully responsive design that works seamlessly across all devices, 
                ensuring medical staff can access critical information anywhere, anytime.
              </p>
            </div>

            <!-- Security -->
            <div class="feature-card bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl p-8 border border-indigo-200/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <div class="w-16 h-16 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
              </div>
              <h3 class="text-2xl font-bold text-gray-900 mb-4">Enterprise Security</h3>
              <p class="text-gray-600 leading-relaxed">
                HIPAA compliant with end-to-end encryption, role-based access control, 
                and comprehensive audit trails for complete data security.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div class="max-w-7xl mx-auto px-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div class="stat-item">
              <div class="text-4xl md:text-5xl font-bold text-white mb-2">99.9%</div>
              <div class="text-blue-100">Accuracy Rate</div>
            </div>
            <div class="stat-item">
              <div class="text-4xl md:text-5xl font-bold text-white mb-2">80%</div>
              <div class="text-blue-100">Faster Triage</div>
            </div>
            <div class="stat-item">
              <div class="text-4xl md:text-5xl font-bold text-white mb-2">24/7</div>
              <div class="text-blue-100">Availability</div>
            </div>
            <div class="stat-item">
              <div class="text-4xl md:text-5xl font-bold text-white mb-2">1000+</div>
              <div class="text-blue-100">Lives Saved</div>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA Section -->
      <section class="py-20 bg-gray-50">
        <div class="max-w-4xl mx-auto px-6 text-center">
          <h2 class="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Ready to Transform Emergency Care?
          </h2>
          <p class="text-xl text-gray-600 mb-12">
            Join leading hospitals worldwide in revolutionizing patient triage with AI-powered intelligence.
          </p>
          <div class="flex flex-col sm:flex-row gap-6 justify-center">
            <button 
              (click)="navigateToTriage()"
              class="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl text-lg shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105">
              Start Free Trial
            </button>
            <button 
              (click)="navigateToDemo()"
              class="px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl text-lg hover:border-blue-500 hover:text-blue-600 transition-all duration-300">
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="bg-gray-900 text-white py-12">
        <div class="max-w-7xl mx-auto px-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div class="flex items-center space-x-3 mb-4">
                <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <span class="text-xl font-bold">MedAssist</span>
              </div>
              <p class="text-gray-400">
                AI-powered emergency triage system revolutionizing healthcare delivery worldwide.
              </p>
            </div>
            
            <div>
              <h4 class="font-semibold mb-4">Product</h4>
              <ul class="space-y-2 text-gray-400">
                <li><a href="#" class="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" class="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" class="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h4 class="font-semibold mb-4">Company</h4>
              <ul class="space-y-2 text-gray-400">
                <li><a href="#" class="hover:text-white transition-colors">About</a></li>
                <li><a href="#" class="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" class="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h4 class="font-semibold mb-4">Support</h4>
              <ul class="space-y-2 text-gray-400">
                <li><a href="#" class="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" class="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" class="hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          
          <div class="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 MedAssist. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .feature-card {
      backdrop-filter: blur(20px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .stat-item {
      opacity: 0;
      transform: translateY(30px);
    }
    
    .hero-title span {
      display: inline-block;
      transform: translateY(50px);
    }
    
    .hero-subtitle {
      transform: translateY(30px);
    }
    
    .hero-cta {
      transform: translateY(30px);
    }
  `]
})
export class ProfessionalLandingComponent implements OnInit, AfterViewInit {
  @ViewChild('landingContent', { static: false }) landingContent!: ElementRef;

  constructor(
    private router: Router,
    private animationService: AnimationService
  ) {}

  ngOnInit() {}

  ngAfterViewInit() {
    this.initAnimations();
  }

  private initAnimations() {
    // Hero animations - using timeline for more complex animations
    const timeline = this.animationService.createTimeline();
    
    if (this.animationService.isAvailable()) {
      // Set initial states
      this.animationService.set('.hero-title span', { y: 30, opacity: 0 });
      this.animationService.set('.hero-subtitle', { y: 20, opacity: 0 });
      this.animationService.set('.hero-cta', { y: 20, opacity: 0 });
      this.animationService.set('.stat-item', { y: 30, opacity: 0 });
      
      // Animate hero elements with delays
      this.animationService.fadeInUp('.hero-title span', {
        duration: 1.2,
        stagger: 0.3,
        y: 30
      });
      
      setTimeout(() => {
        this.animationService.fadeInUp('.hero-subtitle', {
          duration: 1,
          y: 20
        });
      }, 800);
      
      setTimeout(() => {
        this.animationService.fadeInUp('.hero-cta', {
          duration: 1,
          y: 20
        });
      }, 1600);
      
      // Feature cards animation
      setTimeout(() => {
        this.animationService.fadeInUp('.feature-card', {
          duration: 0.8,
          stagger: 0.1,
          y: 50
        });
      }, 500);
      
      // Stats animation
      setTimeout(() => {
        this.animationService.fadeInUp('.stat-item', {
          duration: 0.8,
          stagger: 0.2,
          y: 30
        });
      }, 300);
    }
  }

  navigateToTriage() {
    this.router.navigate(['/triage']);
  }

  navigateToDemo() {
    this.router.navigate(['/admin-dashboard']);
  }
}
