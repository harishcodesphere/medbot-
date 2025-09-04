import { Component, ElementRef, AfterViewInit, ViewChild, OnDestroy, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { ThreeDHeroComponent } from '../components/3d-hero/3d-hero.component';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [ThreeDHeroComponent],
  template: `
         <div class="min-h-screen bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 overflow-hidden relative">
      <!-- Animated Background Elements -->
      <div class="absolute inset-0">
        <!-- Grid Pattern -->
         <div class="absolute inset-0 bg-grid-pattern opacity-8"></div>
         
         <!-- Floating Geometric Shapes - More Subtle -->
         <div class="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-slate-600 to-slate-500 rounded-full opacity-15 animate-float-slow floating-shape"></div>
         <div class="absolute top-40 right-20 w-24 h-24 bg-gradient-to-r from-slate-500 to-slate-400 rounded-lg opacity-15 animate-float-delayed floating-shape"></div>
         <div class="absolute bottom-32 left-1/4 w-20 h-20 bg-gradient-to-r from-slate-600 to-slate-500 rounded-full opacity-15 animate-float floating-shape"></div>
         <div class="absolute bottom-20 right-1/3 w-16 h-16 bg-gradient-to-r from-slate-500 to-slate-400 rounded-lg opacity-15 animate-float-slow floating-shape"></div>
         
         <!-- Creative Floating Elements - More Subtle -->
         <div class="absolute top-32 left-1/3 w-8 h-8 bg-gradient-to-r from-slate-400 to-slate-300 rounded-full opacity-40 animate-bounce creative-element"></div>
         <div class="absolute top-48 right-1/4 w-6 h-6 bg-gradient-to-r from-slate-400 to-slate-300 rounded-full opacity-40 animate-ping creative-element"></div>
         <div class="absolute bottom-40 left-1/3 w-10 h-10 bg-gradient-to-r from-slate-400 to-slate-300 rounded-lg opacity-40 animate-pulse creative-element"></div>
         
         <!-- Animated Text Particles - More Subtle -->
         <div class="absolute top-1/4 left-1/2 text-xs text-slate-400 opacity-40 animate-float-slow text-particle">AI</div>
         <div class="absolute top-1/3 right-1/4 text-xs text-slate-400 opacity-40 animate-float-delayed text-particle">ML</div>
         <div class="absolute bottom-1/3 left-1/4 text-xs text-slate-400 opacity-40 animate-float text-particle">Data</div>
         
         <!-- Connection Lines - More Subtle -->
         <div class="absolute top-1/2 left-1/4 w-px h-32 bg-gradient-to-b from-transparent via-slate-500 to-transparent opacity-25"></div>
         <div class="absolute top-1/3 right-1/3 w-32 h-px bg-gradient-to-r from-transparent via-slate-500 to-transparent opacity-25"></div>
         <div class="absolute bottom-1/3 left-1/2 w-px h-24 bg-gradient-to-b from-transparent via-slate-500 to-transparent opacity-25"></div>
      </div>

      <!-- Main Content -->
      <div class="relative z-10 min-h-screen flex flex-col">
        <!-- Navigation Header -->
        <header class="px-6 py-8">
          <nav class="max-w-7xl mx-auto flex justify-between items-center">
            <div class="flex items-center space-x-4">
              <!-- 3D Hospital Scene Container -->
              <div class="w-20 h-16 relative" #hospitalSceneContainer>
                <canvas #hospitalSceneCanvas class="w-full h-full"></canvas>
              </div>
              <!-- Text Logo -->
              <span class="text-2xl font-bold text-white" #logoText>
                <span class="logo-letter" data-letter="M">M</span>
                <span class="logo-letter" data-letter="e">e</span>
                <span class="logo-letter" data-letter="d">d</span>
                <span class="logo-letter" data-letter="A">A</span>
                <span class="logo-letter" data-letter="s">s</span>
                <span class="logo-letter" data-letter="s">s</span>
                <span class="logo-letter" data-letter="i">i</span>
                <span class="logo-letter" data-letter="s">s</span>
                <span class="logo-letter" data-letter="t">t</span>
              </span>
            </div>
            
            <div class="hidden md:flex items-center space-x-8">
              <a href="#features" class="text-gray-300 hover:text-white transition-colors duration-200">Features</a>
              <a href="#about" class="text-gray-300 hover:text-white transition-colors duration-200">About</a>
              <a href="#contact" class="text-gray-300 hover:text-white transition-colors duration-200">Contact</a>
            </div>
          </nav>
        </header>

        <!-- Hero Section -->
        <main class="flex-1 flex items-center justify-center px-6 py-6">
          <div class="max-w-7xl mx-auto text-center w-full">
                         <!-- 3D Hero Section -->
             <div class="relative mb-2 flex justify-center">
               <app-3d-hero class="w-full h-80 sm:h-[400px] max-w-4xl"></app-3d-hero>
                  </div>
                  
            <!-- Technology Stack Section - Right After 3D Hero -->
            <div class="mb-4 max-w-4xl mx-auto px-4" #techStack>
              <h3 class="text-lg font-semibold text-white text-center mb-3">Powered by Advanced Technology</h3>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="bg-white/5 backdrop-blur-lg rounded-xl p-3 border border-white/10 text-center hover:bg-white/10 transition-all duration-300">
                  <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div class="text-xs font-medium text-white">Machine Learning</div>
                </div>
                <div class="bg-white/5 backdrop-blur-lg rounded-xl p-3 border border-white/10 text-center hover:bg-white/10 transition-all duration-300">
                  <div class="w-10 h-10 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div class="text-xs font-medium text-white">AI Algorithms</div>
                  </div>
                <div class="bg-white/5 backdrop-blur-lg rounded-xl p-3 border border-white/10 text-center hover:bg-white/10 transition-all duration-300">
                  <div class="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                </div>
                  <div class="text-xs font-medium text-white">Big Data</div>
                  </div>
                <div class="bg-white/5 backdrop-blur-lg rounded-xl p-3 border border-white/10 text-center hover:bg-white/10 transition-all duration-300">
                  <div class="w-10 h-10 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  <div class="text-xs font-medium text-white">Cloud Native</div>
                  </div>
                </div>
                </div>

                         <!-- Main Headline -->
             <div class="mb-4" #heroTitle>
               <h1 class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight">
                 <span class="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent block title-word">
                   AI-Powered
                   <span class="inline-block ml-2 creative-dot">●</span>
                 </span>
                 <span class="text-white block title-word">
                   Emergency Triage
                   <span class="inline-block ml-3 creative-exclamation">!</span>
                 </span>
               </h1>
                </div>

             <!-- Testimonial Section - Right After Hero Title -->
             <div class="mb-6 max-w-4xl mx-auto px-4" #testimonialSection>
               <div class="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10">
                 <div class="flex items-center justify-center mb-3">
                   <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                     <svg class="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                       <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                </div>
                 <blockquote class="text-base text-gray-300 text-center mb-2 italic">
                   "MedAssist has revolutionized our emergency triage process. The AI-powered system has reduced our response time by 40% and improved patient outcomes significantly."
                 </blockquote>
                 <div class="text-center">
                   <div class="text-white font-semibold text-sm">Dr. Sarah Johnson</div>
                   <div class="text-gray-400 text-xs">Chief Medical Officer, City General Hospital</div>
                </div>
              </div>
            </div>
            
            <!-- Subtitle -->
             <div class="mb-6" #heroSubtitle>
               <p class="text-lg sm:text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed px-4">
              Revolutionizing emergency healthcare with intelligent triage systems, 
              real-time patient monitoring, and data-driven medical insights
            </p>
             </div>

            <!-- Floating Feature Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 max-w-6xl mx-auto px-4" #heroCards>
              <!-- Analytics Card -->
              <div class="group relative feature-card">
                <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl transform hover:scale-105 hover:-translate-y-2 transition-all duration-500">
                  <div class="w-12 h-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-lg">
                    <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 class="text-xl font-semibold text-white mb-3">Advanced Analytics</h3>
                  <p class="text-gray-300">Real-time patient data analysis and predictive insights for better decision making</p>
                </div>
              </div>

              <!-- AI Intelligence Card -->
              <div class="group relative feature-card">
                <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl transform hover:scale-105 hover:-translate-y-2 transition-all duration-500">
                  <div class="w-12 h-12 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-lg">
                    <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 class="text-xl font-semibold text-white mb-3">AI Intelligence</h3>
                  <p class="text-gray-300">Machine learning algorithms for accurate triage assessment and treatment recommendations</p>
                </div>
              </div>

              <!-- Innovation Card -->
              <div class="group relative feature-card">
                <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl transform hover:scale-105 hover:-translate-y-2 transition-all duration-500">
                  <div class="w-12 h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-lg">
                    <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 class="text-xl font-semibold text-white mb-3">Innovation</h3>
                  <p class="text-gray-300">Cutting-edge technology transforming emergency healthcare delivery and patient outcomes</p>
                </div>
              </div>
            </div>

            <!-- Main Portal Access Buttons -->
            <div class="mb-8 px-4 relative">
              <!-- Animated background elements -->
              <div class="absolute inset-0 -z-10">
                <div class="absolute top-0 left-1/4 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div class="absolute top-0 right-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl animate-pulse" style="animation-delay: 1s;"></div>
                <div class="absolute bottom-0 left-1/3 w-28 h-28 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style="animation-delay: 2s;"></div>
                <div class="absolute bottom-0 right-1/3 w-20 h-20 bg-cyan-500/10 rounded-full blur-2xl animate-pulse" style="animation-delay: 0.5s;"></div>
              </div>
              
              <!-- Glowing backdrop -->
              <div class="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-emerald-500/5 rounded-3xl blur-xl -z-10"></div>
              
              <h2 class="text-2xl font-bold text-white text-center mb-6 relative z-10">
                <span class="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-lg">
                  Access Your Portal
                </span>
                <!-- Decorative line -->
                <div class="w-24 h-1 bg-gradient-to-r from-blue-400 to-cyan-400 mx-auto mt-3 rounded-full"></div>
              </h2>
              
              <!-- Floating Animation Container -->
              <div class="relative max-w-6xl mx-auto z-10" #heroButtons>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  <!-- Medical Staff Portal -->
                  <div class="relative group">
              <button 
                (click)="navigateToRole('medical')"
                      class="w-full bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white font-bold rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-blue-500/50 transition-all duration-300 overflow-hidden border-2 border-blue-400/30 hover:border-blue-300/60 backdrop-blur-sm hover:animate-pulse"
                      style="animation-delay: 0s;">
                
                <!-- Animated background pattern -->
                <div class="absolute inset-0 opacity-20">
                  <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-cyan-400/30 to-blue-600/30 animate-pulse"></div>
                  <div class="absolute top-2 left-2 w-3 h-3 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0s;"></div>
                  <div class="absolute top-4 right-4 w-2 h-2 bg-cyan-300/50 rounded-full animate-bounce" style="animation-delay: 0.5s;"></div>
                  <div class="absolute bottom-4 left-4 w-2 h-2 bg-blue-300/50 rounded-full animate-bounce" style="animation-delay: 1s;"></div>
                  <div class="absolute bottom-2 right-2 w-3 h-3 bg-white/30 rounded-full animate-bounce" style="animation-delay: 1.5s;"></div>
                </div>
                
                <!-- Glowing border effect -->
                <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm -z-10"></div>
                
                                          <div class="p-6 text-center relative z-10">
                        <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/30 transition-all duration-300 shadow-lg group-hover:shadow-white/20">
                          <svg class="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                        </div>
                        <h3 class="text-lg font-bold mb-2 group-hover:text-cyan-100 transition-colors duration-300">Medical Staff Portal</h3>
                        <p class="text-sm text-blue-100 opacity-90 group-hover:opacity-100 transition-opacity duration-300">Patient Management & Triage</p>
                      </div>
                
                                      <div class="absolute inset-0 bg-gradient-to-br from-blue-400 to-cyan-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left opacity-20"></div>
              </button>
                  </div>

                  <!-- Admin Dashboard -->
                  <div class="relative group">
              <button 
                (click)="navigateToRole('admin')"
                      class="w-full bg-gradient-to-br from-purple-500 via-indigo-600 to-purple-700 text-white font-bold rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-purple-500/50 transition-all duration-300 overflow-hidden border-2 border-purple-400/30 hover:border-purple-300/60 backdrop-blur-sm hover:animate-bounce"
                      style="animation-delay: 0.5s;">
                
                <!-- Animated background pattern -->
                <div class="absolute inset-0 opacity-20">
                  <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-pink-400/30 to-purple-600/30 animate-pulse"></div>
                  <div class="absolute top-3 left-3 w-3 h-3 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0.2s;"></div>
                  <div class="absolute top-6 right-6 w-2 h-2 bg-pink-300/50 rounded-full animate-bounce" style="animation-delay: 0.7s;"></div>
                  <div class="absolute bottom-6 left-6 w-2 h-2 bg-purple-300/50 rounded-full animate-bounce" style="animation-delay: 1.2s;"></div>
                  <div class="absolute bottom-3 right-3 w-3 h-3 bg-white/30 rounded-full animate-bounce" style="animation-delay: 1.7s;"></div>
                </div>
                
                <!-- Glowing border effect -->
                <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400 via-pink-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm -z-10"></div>
                
                                          <div class="p-6 text-center relative z-10">
                        <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/30 transition-all duration-300 shadow-lg group-hover:shadow-white/20">
                          <svg class="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                        </div>
                        <h3 class="text-lg font-bold mb-2 group-hover:text-pink-100 transition-colors duration-300">Admin Dashboard</h3>
                        <p class="text-sm text-purple-100 opacity-90 group-hover:opacity-100 transition-opacity duration-300">Analytics & Management</p>
                      </div>
                
                                      <div class="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left opacity-20"></div>
                    </button>
                  </div>

                  <!-- Medical Staff AI -->
                  <div class="relative group">
                    <button 
                      (click)="navigateToRole('chatbot')"
                      class="w-full bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 text-white font-bold rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-emerald-500/50 transition-all duration-300 overflow-hidden border-2 border-emerald-400/30 hover:border-emerald-300/60 backdrop-blur-sm hover:animate-ping"
                      style="animation-delay: 1s;">
                
                <!-- Animated background pattern -->
                <div class="absolute inset-0 opacity-20">
                  <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-teal-400/30 to-emerald-600/30 animate-pulse"></div>
                  <div class="absolute top-2 right-2 w-3 h-3 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0.3s;"></div>
                  <div class="absolute top-5 left-5 w-2 h-2 bg-teal-300/50 rounded-full animate-bounce" style="animation-delay: 0.8s;"></div>
                  <div class="absolute bottom-5 right-5 w-2 h-2 bg-emerald-300/50 rounded-full animate-bounce" style="animation-delay: 1.3s;"></div>
                  <div class="absolute bottom-2 left-2 w-3 h-3 bg-white/30 rounded-full animate-bounce" style="animation-delay: 1.8s;"></div>
                </div>
                
                <!-- Glowing border effect -->
                <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm -z-10"></div>
                
                      <div class="p-6 text-center relative z-10">
                        <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/30 transition-all duration-300 shadow-lg group-hover:shadow-white/20">
                          <svg class="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                        </div>
                        <h3 class="text-lg font-bold mb-2 group-hover:text-teal-100 transition-colors duration-300">Medical Staff AI</h3>
                        <p class="text-sm text-emerald-100 opacity-90 group-hover:opacity-100 transition-opacity duration-300">AI Health Assistant</p>
                      </div>
                
                      <div class="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left opacity-20"></div>
                    </button>
                  </div>

                  <!-- Communication Hub -->
                  <div class="relative group">
                    <button 
                      (click)="navigateToRole('communication')"
                      class="w-full bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 text-white font-bold rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-cyan-500/50 transition-all duration-300 overflow-hidden border-2 border-cyan-400/30 hover:border-cyan-300/60 backdrop-blur-sm hover:animate-spin"
                      style="animation-delay: 1.5s;">
                
                <!-- Animated background pattern -->
                <div class="absolute inset-0 opacity-20">
                  <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-400/30 to-cyan-600/30 animate-pulse"></div>
                  <div class="absolute top-4 left-4 w-2 h-2 bg-white/40 rounded-full animate-bounce" style="animation-delay: 0.4s;"></div>
                  <div class="absolute top-7 right-7 w-3 h-3 bg-cyan-300/50 rounded-full animate-bounce" style="animation-delay: 0.9s;"></div>
                  <div class="absolute bottom-7 left-7 w-2 h-2 bg-blue-300/50 rounded-full animate-bounce" style="animation-delay: 1.4s;"></div>
                  <div class="absolute bottom-4 right-4 w-3 h-3 bg-white/30 rounded-full animate-bounce" style="animation-delay: 1.9s;"></div>
                </div>
                
                <!-- Glowing border effect -->
                <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm -z-10"></div>
                
                      <div class="p-6 text-center relative z-10">
                        <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-white/30 transition-all duration-300 shadow-lg group-hover:shadow-white/20">
                          <svg class="w-8 h-8 text-white group-hover:scale-110 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </div>
                        <h3 class="text-lg font-bold mb-2 group-hover:text-blue-100 transition-colors duration-300">Communication Hub</h3>
                        <p class="text-sm text-cyan-100 opacity-90 group-hover:opacity-100 transition-opacity duration-300">Team Collaboration</p>
                      </div>
                
                      <div class="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left opacity-20"></div>
                    </button>
                  </div>
                </div>
              </div>
            </div>

                                     <!-- Secondary Action Buttons -->
            <div class="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-6 px-4" #secondaryButtons>
               <button 
                 (click)="navigateToRole('contact')"
                 class="group relative w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-white/10 backdrop-blur-lg text-white font-semibold rounded-xl border border-white/20 shadow-xl transform hover:scale-105 hover:bg-white/20 transition-all duration-300">
                 <span class="flex items-center">
                   <svg class="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 00-2-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                   </svg>
                   Contact Sales
                </span>
              </button>
            </div>

            

            <!-- Trust Indicators -->
            <div class="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-8 md:space-x-12 text-gray-400 px-4" #trustIndicators>
              <div class="flex items-center space-x-2">
                 <svg class="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                <span>HIPAA Compliant</span>
              </div>
              <div class="flex items-center space-x-2">
                 <svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                   <path fill-rule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                 <span>AI-Powered</span>
              </div>
              <div class="flex items-center space-x-2">
                 <svg class="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                   <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd" />
                </svg>
                 <span>Real-time</span>
              </div>
            </div>





            

            

          </div>
        </main>

        <!-- Footer -->
        <footer class="px-6 py-8 border-t border-white/10">
          <div class="max-w-7xl mx-auto text-center text-gray-400">
            <p>&copy; 2025 Harish Research Hospitals. All rights reserved. | Enterprise Healthcare Solutions</p>
          </div>
        </footer>
      </div>
    </div>
  `,
  styleUrls: ['./landing-page.component.scss']
})
export class LandingPageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('heroTitle', { static: true }) heroTitle!: ElementRef<HTMLElement>;
  @ViewChild('heroSubtitle', { static: true }) heroSubtitle!: ElementRef<HTMLElement>;
  @ViewChild('heroCards', { static: true }) heroCards!: ElementRef<HTMLElement>;
  @ViewChild('heroButtons', { static: true }) heroButtons!: ElementRef<HTMLElement>;

  @ViewChild('trustIndicators', { static: true }) trustIndicators!: ElementRef<HTMLElement>;
  @ViewChild('testimonialSection', { static: true }) testimonialSection!: ElementRef<HTMLElement>;
  @ViewChild('logoText', { static: true }) logoText!: ElementRef<HTMLElement>;
  @ViewChild('hospitalSceneContainer', { static: true }) hospitalSceneContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('hospitalSceneCanvas', { static: true }) hospitalSceneCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('techStack', { static: true }) techStack!: ElementRef<HTMLElement>;

  // Three.js properties
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animationId!: number;
  private hospitalGroup!: THREE.Group;
  private mouseX = 0;
  private mouseY = 0;

  constructor(private router: Router) {}

  ngAfterViewInit() {
    this.initGSAPAnimations();
    this.initHospitalScene();
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  private initGSAPAnimations() {
    // Register GSAP plugins
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (error) {
      console.error('❌ Error registering ScrollTrigger:', error);
      return;
    }

    // Create main timeline
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

         // Logo animation - stagger each letter with subtle bounce effect
     const logoLetters = this.logoText.nativeElement.querySelectorAll('.logo-letter');
     tl.fromTo(logoLetters, 
       { 
         opacity: 0, 
         y: -30,
         scale: 0.8,
         rotation: -45
       },
       { 
         opacity: 1, 
         y: 0,
         scale: 1,
         rotation: 0,
         duration: 0.4,
         stagger: 0.05,
         ease: "power2.out"
       }
     );



         // Add subtle continuous floating animation for logo letters
     logoLetters.forEach((letter, index) => {
       gsap.to(letter, {
         y: -2,
         duration: 2 + index * 0.2,
         repeat: -1,
         yoyo: true,
         ease: "power1.inOut",
         delay: 1 + index * 0.1
       });
     });

         // Hero title animation - stagger each word with subtle effects
     const titleWords = this.heroTitle.nativeElement.querySelectorAll('.title-word');
     
     tl.fromTo(titleWords, 
       { 
         opacity: 0, 
         y: 60, 
         scale: 0.9
       },
       { 
         opacity: 1, 
         y: 0, 
         scale: 1,
         duration: 0.5,
         stagger: 0.08,
         ease: "power2.out"
       }
     );

    // Creative punctuation animations
    const creativeDot = this.heroTitle.nativeElement.querySelector('.creative-dot');
    const creativeExclamation = this.heroTitle.nativeElement.querySelector('.creative-exclamation');
    
    if (creativeDot) {
      tl.fromTo(creativeDot,
        { 
          opacity: 0, 
          scale: 0,
          rotation: -180
        },
        { 
          opacity: 1, 
          scale: 1,
          rotation: 0,
          duration: 0.4,
          ease: "elastic.out(1, 0.8)"
        },
        "-=0.2"
      );
    }

    if (creativeExclamation) {
      tl.fromTo(creativeExclamation,
        { 
          opacity: 0, 
          scale: 0,
          y: -20,
          rotation: 180
        },
        { 
          opacity: 1, 
          scale: 1,
          y: 0,
          rotation: 0,
          duration: 0.4,
          ease: "elastic.out(1, 0.8)"
        },
        "-=0.1"
      );
    }

         // Hero subtitle animation
     tl.fromTo(this.heroSubtitle.nativeElement,
       { 
         opacity: 0, 
         y: 60,
         scale: 0.8
       },
       { 
         opacity: 1, 
         y: 0,
         scale: 1,
         duration: 0.5,
         ease: "power2.out"
       },
       "-=0.2"
     );

     // Technology stack animation - right after 3D hero
     tl.fromTo(this.techStack.nativeElement,
       { 
         opacity: 0, 
         y: 20,
         scale: 0.95
       },
       { 
         opacity: 1, 
         y: 0,
         scale: 1,
         duration: 0.4,
         ease: "power2.out"
       },
       "-=0.1"
     );

     // Testimonial section animation - right after hero title
     tl.fromTo(this.testimonialSection.nativeElement,
       { 
         opacity: 0, 
         y: 30,
         scale: 0.95
       },
       { 
         opacity: 1, 
         y: 0,
         scale: 1,
         duration: 0.3,
         ease: "power2.out"
       },
       "-=0.1"
     );

         // Feature cards animation - stagger from bottom
     const cards = this.heroCards.nativeElement.querySelectorAll('.feature-card');
     tl.fromTo(cards,
       { 
         opacity: 0, 
         y: 60,
         scale: 0.9
       },
       { 
         opacity: 1, 
         y: 0,
         scale: 1,
         duration: 0.4,
         stagger: 0.1,
         ease: "power2.out"
       },
       "-=0.1"
     );

    // Primary buttons animation
    tl.fromTo(this.heroButtons.nativeElement,
      { 
        opacity: 0, 
        y: 40,
        scale: 0.95
      },
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 0.4,
        ease: "elastic.out(1, 0.8)"
      },
      "-=0.1"
    );

    

    // Trust indicators animation
    tl.fromTo(this.trustIndicators.nativeElement,
      { 
        opacity: 0, 
        y: 20,
        scale: 0.95
      },
      { 
        opacity: 1, 
        y: 0,
        scale: 1,
        duration: 0.3,
        ease: "power2.out"
      },
      "-=0.05"
    );



    // Add scroll-triggered animations
    this.setupScrollAnimations();
    
    // Animate creative floating elements
    this.animateCreativeElements();
  }

  private animateCreativeElements() {
    // Animate creative elements with staggered delays
    const creativeElements = document.querySelectorAll('.creative-element');
    const textParticles = document.querySelectorAll('.text-particle');
    
    // Stagger animation for creative elements
    gsap.fromTo(creativeElements,
      { 
        opacity: 0, 
        scale: 0,
        y: 50
      },
      { 
        opacity: 0.6, 
        scale: 1,
        y: 0,
        duration: 1,
        stagger: 0.2,
        ease: "back.out(1.7)"
      }
    );

    // Text particle animations
    gsap.fromTo(textParticles,
      { 
        opacity: 0, 
        scale: 0.5,
        y: 30
      },
      { 
        opacity: 0.4, 
        scale: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.3,
        ease: "power2.out"
      }
    );

    // Continuous floating animations
    creativeElements.forEach((element, index) => {
      gsap.to(element, {
        y: -20,
        rotation: 360,
        duration: 3 + index,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut"
      });
    });
  }

  private setupScrollAnimations() {
    // Parallax effect for background elements
    gsap.to('.floating-shape', {
      y: -100,
      scrollTrigger: {
        trigger: 'body',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1
      }
    });

    // Stagger animation for feature cards on scroll
    ScrollTrigger.batch('.feature-card', {
      start: 'top 80%',
      onEnter: (elements) => {
        gsap.fromTo(elements,
          { 
            opacity: 0, 
            y: 50,
            scale: 0.9
          },
          { 
            opacity: 1, 
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: "power2.out"
          }
        );
      }
    });

    // Text reveal animation on scroll
    ScrollTrigger.batch('.text-reveal', {
      start: 'top 85%',
      onEnter: (elements) => {
        gsap.fromTo(elements,
          { 
            opacity: 0, 
            y: 30
          },
          { 
            opacity: 1, 
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power2.out"
          }
        );
      }
    });

    // Add hover animations for interactive elements
    this.setupHoverAnimations();
  }

  private setupHoverAnimations() {
    // Button hover effects
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
      button.addEventListener('mouseenter', () => {
        gsap.to(button, {
          scale: 1.05,
          duration: 0.3,
          ease: "power2.out"
        });
      });

      button.addEventListener('mouseleave', () => {
        gsap.to(button, {
          scale: 1,
          duration: 0.3,
          ease: "power2.out"
        });
      });
    });

    // Feature card hover effects
    const cards = document.querySelectorAll('.feature-card');
    cards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          y: -8,
          scale: 1.02,
          duration: 0.4,
          ease: "power2.out"
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          y: 0,
          scale: 1,
          duration: 0.4,
          ease: "power2.out"
        });
      });
    });
  }

    private initHospitalScene() {
    const container = this.hospitalSceneContainer.nativeElement;
    const canvas = this.hospitalSceneCanvas.nativeElement;
    
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = null; // Transparent background

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 0, 5);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ 
      canvas: canvas,
      alpha: true,
      antialias: true
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    // Point lights for dramatic effect
    const pointLight1 = new THREE.PointLight(0xff6b6b, 0.5, 100);
    pointLight1.position.set(-5, 5, 5);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x4ecdc4, 0.5, 100);
    pointLight2.position.set(5, -5, 5);
    this.scene.add(pointLight2);

    // Create hospital scene
    this.createHospitalScene();
    this.animate();
    this.setupEventListeners();
  }

  private createHospitalScene() {
    this.hospitalGroup = new THREE.Group();

    // Create hospital building
    this.createHospitalBuilding();
    
    // Create medical staff
    this.createMedicalStaff();
    
    // Create medical equipment
    this.createMedicalEquipment();

    this.scene.add(this.hospitalGroup);
    this.hospitalGroup.position.y = -0.5;
    this.hospitalGroup.rotation.x = -0.1;
  }

  private createHospitalBuilding() {
    const buildingGroup = new THREE.Group();

    // Main hospital building
    const buildingGeometry = new THREE.BoxGeometry(1.5, 1.0, 0.8);
    const buildingMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
    building.position.set(0, 0, 0);
    buildingGroup.add(building);

    // Hospital roof
    const roofGeometry = new THREE.ConeGeometry(1.0, 0.4, 4);
    const roofMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.set(0, 0.7, 0);
    roof.rotation.y = Math.PI / 4;
    buildingGroup.add(roof);

    // Cross symbol on roof
    const crossGeometry = new THREE.BoxGeometry(0.1, 0.4, 0.05);
    const crossMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const crossVertical = new THREE.Mesh(crossGeometry, crossMaterial);
    crossVertical.position.set(0, 0.9, 0);
    buildingGroup.add(crossVertical);

    const crossHorizontal = new THREE.Mesh(crossGeometry, crossMaterial);
    crossHorizontal.position.set(0, 0.9, 0);
    crossHorizontal.rotation.z = Math.PI / 2;
    buildingGroup.add(crossHorizontal);

    // Windows
    this.createWindows(buildingGroup);

    this.hospitalGroup.add(buildingGroup);
  }

  private createWindows(buildingGroup: THREE.Group) {
    const windowGeometry = new THREE.BoxGeometry(0.2, 0.25, 0.02);
    const windowMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.8
    });

    // Create multiple windows
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 2; j++) {
        const window = new THREE.Mesh(windowGeometry, windowMaterial);
        window.position.set(
          -0.6 + i * 0.4,
          -0.2 + j * 0.4,
          0.41
        );
        buildingGroup.add(window);
      }
    }
  }

  private createMedicalStaff() {
    const staffGroup = new THREE.Group();

    // Create a nurse figure
    this.createNurse(staffGroup);
    
    // Create a doctor figure
    this.createDoctor(staffGroup);

    this.hospitalGroup.add(staffGroup);
  }

  private createNurse(staffGroup: THREE.Group) {
    const nurseGroup = new THREE.Group();

    // Nurse body (white uniform)
    const bodyGeometry = new THREE.CylinderGeometry(0.1, 0.12, 0.4, 8);
    const bodyMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.set(-0.6, -0.1, 0);
    nurseGroup.add(body);

    // Nurse head
    const headGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const headMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffdbac,
      transparent: true,
      opacity: 0.9
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(-0.6, 0.2, 0);
    nurseGroup.add(head);

    // Nurse cap
    const capGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8);
    const capMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const cap = new THREE.Mesh(capGeometry, capMaterial);
    cap.position.set(-0.6, 0.25, 0);
    nurseGroup.add(cap);

    // Red cross on cap
    const crossGeometry = new THREE.BoxGeometry(0.02, 0.04, 0.01);
    const crossMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const cross = new THREE.Mesh(crossGeometry, crossMaterial);
    cross.position.set(-0.6, 0.27, 0.03);
    nurseGroup.add(cross);

    staffGroup.add(nurseGroup);
  }

  private createDoctor(staffGroup: THREE.Group) {
    const doctorGroup = new THREE.Group();

    // Doctor body (white coat)
    const bodyGeometry = new THREE.CylinderGeometry(0.1, 0.12, 0.4, 8);
    const bodyMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.set(0.6, -0.1, 0);
    doctorGroup.add(body);

    // Doctor head
    const headGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const headMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffdbac,
      transparent: true,
      opacity: 0.9
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.set(0.6, 0.2, 0);
    doctorGroup.add(head);

    // Stethoscope
    const stethGeometry = new THREE.TorusGeometry(0.1, 0.015, 8, 16);
    const stethMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.9
    });
    const stethoscope = new THREE.Mesh(stethGeometry, stethMaterial);
    stethoscope.position.set(0.6, 0.2, 0);
    stethoscope.rotation.x = Math.PI / 2;
    doctorGroup.add(stethoscope);

    staffGroup.add(doctorGroup);
  }

  private createMedicalEquipment() {
    const equipmentGroup = new THREE.Group();

    // Medical cross symbol
    this.createMedicalCross(equipmentGroup);
    
    // Heart rate monitor
    this.createHeartMonitor(equipmentGroup);
    
    // Pill bottle
    this.createPillBottle(equipmentGroup);

    this.hospitalGroup.add(equipmentGroup);
  }

  private createMedicalCross(equipmentGroup: THREE.Group) {
    const crossGroup = new THREE.Group();

    // Vertical bar
    const verticalGeometry = new THREE.BoxGeometry(0.06, 0.25, 0.06);
    const crossMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const vertical = new THREE.Mesh(verticalGeometry, crossMaterial);
    crossGroup.add(vertical);

    // Horizontal bar
    const horizontal = new THREE.Mesh(verticalGeometry, crossMaterial);
    horizontal.rotation.z = Math.PI / 2;
    crossGroup.add(horizontal);

    crossGroup.position.set(0, 0.5, 0.3);
    equipmentGroup.add(crossGroup);
  }

  private createHeartMonitor(equipmentGroup: THREE.Group) {
    // Monitor screen
    const screenGeometry = new THREE.BoxGeometry(0.2, 0.12, 0.02);
    const screenMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.9
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.set(-0.8, 0.25, 0.3);
    equipmentGroup.add(screen);

    // Heart rate line
    const lineGeometry = new THREE.BufferGeometry();
    const linePoints = [];
    for (let i = 0; i < 20; i++) {
      const x = (i / 19) * 0.15 - 0.075;
      const y = Math.sin(i * 0.5) * 0.03;
      linePoints.push(new THREE.Vector3(x, y, 0.01));
    }
    lineGeometry.setFromPoints(linePoints);
    const lineMaterial = new THREE.LineBasicMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const heartLine = new THREE.Line(lineGeometry, lineMaterial);
    heartLine.position.set(-0.8, 0.25, 0.31);
    equipmentGroup.add(heartLine);
  }

  private createPillBottle(equipmentGroup: THREE.Group) {
    // Bottle body
    const bottleGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.15, 8);
    const bottleMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const bottle = new THREE.Mesh(bottleGeometry, bottleMaterial);
    bottle.position.set(0.8, 0.1, 0.3);
    equipmentGroup.add(bottle);

    // Bottle cap
    const capGeometry = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 8);
    const capMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.9
    });
    const cap = new THREE.Mesh(capGeometry, capMaterial);
    cap.position.set(0.8, 0.185, 0.3);
    equipmentGroup.add(cap);
  }

  private animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    const time = Date.now() * 0.001;

    // Subtle rotation and floating animation
    this.hospitalGroup.rotation.y += 0.002;
    this.hospitalGroup.rotation.x = Math.sin(time) * 0.03 - 0.1;
    this.hospitalGroup.position.y = -0.5 + Math.sin(time * 0.5) * 0.05;

    // Mouse interaction with damping
    this.hospitalGroup.rotation.y += (this.mouseX * 0.05 - this.hospitalGroup.rotation.y) * 0.01;
    this.hospitalGroup.rotation.x += (this.mouseY * 0.05 - this.hospitalGroup.rotation.x) * 0.01;

    // Animate individual elements
    this.animateHospitalElements(time);

    this.renderer.render(this.scene, this.camera);
  }

  private animateHospitalElements(time: number) {
    // Animate the hospital building elements
    const buildingGroup = this.hospitalGroup.children[0];
    if (buildingGroup) {
      // Subtle pulsing for the cross on the roof
      const cross = buildingGroup.children.find(child => child.position.y > 0.8);
      if (cross) {
        cross.scale.setScalar(1 + Math.sin(time * 2) * 0.05);
      }
    }

    // Animate the medical staff
    const staffGroup = this.hospitalGroup.children[1];
    if (staffGroup) {
      // Gentle swaying motion for the staff
      staffGroup.rotation.z = Math.sin(time * 0.5) * 0.01;
    }

    // Animate the heart monitor
    const equipmentGroup = this.hospitalGroup.children[2];
    if (equipmentGroup) {
      // Find and animate the heart rate line
      const heartLine = equipmentGroup.children.find(child => child.type === 'Line');
      if (heartLine) {
        heartLine.rotation.z = Math.sin(time * 3) * 0.05;
      }
    }
  }

  private setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize());
  }

  private onWindowResize() {
    const container = this.hospitalSceneContainer.nativeElement;
    
    this.camera.aspect = container.clientWidth / container.clientHeight;
    this.camera.updateProjectionMatrix();
    
    this.renderer.setSize(container.clientWidth, container.clientHeight);
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    const container = this.hospitalSceneContainer.nativeElement;
    const rect = container.getBoundingClientRect();
    
    this.mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  navigateToRole(role: string) {
    switch (role) {
      case 'medical':
        this.router.navigate(['/medical-staff-portal']);
        break;
      case 'admin':
        this.router.navigate(['/admin-dashboard']);
        break;
      case 'chatbot':
        this.router.navigate(['/patient-chatbot']);
        break;
      case 'communication':
        this.router.navigate(['/communication-hub']);
        break;

             case 'trial':
         // For demo purposes, redirect to medical staff portal
         // In production, this would go to a trial signup page
         this.router.navigate(['/medical-staff-portal']);
         break;
       case 'demo':
         // For demo purposes, redirect to admin dashboard
         // In production, this would show a demo video or demo environment
       this.router.navigate(['/admin-dashboard']);
         break;
      case 'contact':
        // In production, this would open a contact form or redirect to contact page
        alert('Demo: This would open a contact form to connect with our sales team.');
        break;
      default:
        console.log('Unknown role:', role);
    }
  }


}
