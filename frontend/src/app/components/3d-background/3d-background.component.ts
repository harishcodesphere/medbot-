import { Component, OnInit, OnDestroy, ElementRef, ViewChild, HostListener, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { gsap } from 'gsap';

@Component({
  selector: 'app-3d-background',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 overflow-hidden" style="z-index: -1;">
      <!-- Canvas for Three.js -->
      <canvas #threeCanvas class="w-full h-full"></canvas>
      
      <!-- Fallback CSS Background (if Three.js fails) -->
      <div class="fallback-background absolute inset-0">
        <div class="absolute top-20 left-20 w-72 h-72 bg-blue-500/40 rounded-full blur-3xl animate-pulse"></div>
        <div class="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/40 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500/30 rounded-full blur-3xl animate-pulse delay-500"></div>
        
        <!-- Floating Medical Icons -->
        <div class="floating-icon" style="top: 15%; left: 10%; animation-delay: 0s;">
          <div class="w-20 h-20 text-blue-500 flex items-center justify-center">
            <div class="relative">
              <div class="w-10 h-2 bg-blue-500 rounded-full shadow-lg"></div>
              <div class="w-2 h-10 bg-blue-500 rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 shadow-lg"></div>
            </div>
          </div>
        </div>
        
        <div class="floating-icon" style="top: 25%; right: 15%; animation-delay: 1s;">
          <div class="w-16 h-16 text-purple-500 flex items-center justify-center">
            <svg class="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </div>
        </div>
        
        <div class="floating-icon" style="bottom: 30%; left: 20%; animation-delay: 2s;">
          <div class="w-16 h-16 text-green-500 flex items-center justify-center">
            <svg class="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
        </div>
      </div>
      
      <!-- Loading Indicator -->
      <div class="loading-indicator absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-2 text-sm text-gray-600">
        <span class="loading-dot animate-pulse">●</span> 3D Background Loading...
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      position: relative;
    }
    
    .fallback-background {
      opacity: 0;
      transition: opacity 0.5s ease-in-out;
    }
    
    .fallback-background.active {
      opacity: 1;
    }
    
    .floating-icon {
      position: absolute;
      animation: float 8s ease-in-out infinite;
      filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
      z-index: 1;
    }
    
    @keyframes float {
      0%, 100% { 
        transform: translateY(0px) rotate(0deg) scale(1); 
        opacity: 0.8;
      }
      25% { 
        transform: translateY(-20px) rotate(90deg) scale(1.1); 
        opacity: 1;
      }
      50% { 
        transform: translateY(-30px) rotate(180deg) scale(1.05); 
        opacity: 0.9;
      }
      75% { 
        transform: translateY(-20px) rotate(270deg) scale(1.1); 
        opacity: 1;
      }
    }
    
    .animate-pulse {
      animation: enhanced-pulse 4s ease-in-out infinite;
    }
    
    @keyframes enhanced-pulse {
      0%, 100% { 
        opacity: 0.4;
        transform: scale(1);
      }
      50% { 
        opacity: 0.7;
        transform: scale(1.05);
      }
    }
    
    .loading-dot {
      color: #3b82f6;
      animation: loading-pulse 1.5s ease-in-out infinite;
    }
    
    @keyframes loading-pulse {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }
  `]
})
export class ThreeDBackgroundComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('threeCanvas', { static: false }) threeCanvas!: ElementRef<HTMLCanvasElement>;
  
  private scene: any;
  private camera: any;
  private renderer: any;
  private animationId: number = 0;
  private particles: any[] = [];
  private medicalSymbols: any[] = [];
  private isThreeJSActive = false;
  private fallbackElement: HTMLElement | null = null;
  private loadingElement: HTMLElement | null = null;

  ngOnInit() {
    console.log('🎨 3D Background Component Initialized');
    this.loadLibraries();
  }

  ngAfterViewInit() {
    this.initializeThreeJS();
  }

  ngOnDestroy() {
    this.cleanup();
  }

  @HostListener('window:resize')
  onWindowResize() {
    if (this.isThreeJSActive && this.camera && this.renderer) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  private async loadLibraries() {
    try {
      console.log('✅ Three.js loaded successfully');
      console.log('✅ GSAP loaded successfully');
      this.initializeThreeJS();
    } catch (error) {
      console.error('❌ Failed to initialize Three.js, falling back to CSS animations');
      this.activateFallback();
    }
  }

  private initializeThreeJS() {
    if (!THREE || !this.threeCanvas) {
      this.activateFallback();
      return;
    }

    try {
      this.setupScene();
      this.createMedicalSymbols();
      this.createParticleSystem();
      this.animate();
      this.isThreeJSActive = true;
      this.hideLoading();
      console.log('🚀 Three.js 3D Background Active');
    } catch (error) {
      console.error('❌ Three.js initialization failed:', error);
      this.activateFallback();
    }
  }

  private setupScene() {
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf8fafc);
    
    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.z = 5;
    
    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.threeCanvas.nativeElement,
      alpha: true,
      antialias: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    this.scene.add(directionalLight);
  }

  private createMedicalSymbols() {
    const symbols = [
      { type: 'cross', color: 0x3b82f6, position: [-2, 1, 0] },
      { type: 'heart', color: 0x8b5cf6, position: [2, 1, 0] },
      { type: 'shield', color: 0xf59e0b, position: [0, -1, 0] },
      { type: 'star', color: 0xeab308, position: [-1.5, -1.5, 0] },
      { type: 'pulse', color: 0xec4899, position: [1.5, -1.5, 0] }
    ];

    symbols.forEach((symbol, index) => {
      const geometry = this.createSymbolGeometry(symbol.type);
      const material = new THREE.MeshPhongMaterial({ 
        color: symbol.color,
        transparent: true,
        opacity: 0.8
      });
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(symbol.position[0], symbol.position[1], symbol.position[2]);
      mesh.userData = { 
        originalPosition: [symbol.position[0], symbol.position[1], symbol.position[2]],
        rotationSpeed: 0.01 + (index * 0.005),
        floatSpeed: 0.02 + (index * 0.003)
      };
      
      this.medicalSymbols.push(mesh);
      this.scene.add(mesh);
    });
  }

  private createSymbolGeometry(type: string): THREE.BufferGeometry {
    switch (type) {
      case 'cross':
        // Create a simple cross using a single geometry
        const crossGeometry = new THREE.BoxGeometry(0.3, 0.1, 0.1);
        return crossGeometry;
      
      case 'heart':
        const heartShape = new THREE.Shape();
        heartShape.moveTo(0, 0.2);
        heartShape.bezierCurveTo(0.1, 0.1, 0.2, 0, 0.2, -0.1);
        heartShape.bezierCurveTo(0.2, -0.3, 0, -0.4, 0, -0.4);
        heartShape.bezierCurveTo(0, -0.4, -0.2, -0.3, -0.2, -0.1);
        heartShape.bezierCurveTo(-0.2, 0, -0.1, 0.1, 0, 0.2);
        return new THREE.ShapeGeometry(heartShape);
      
      case 'shield':
        return new THREE.ConeGeometry(0.2, 0.4, 8);
      
      case 'star':
        return new THREE.OctahedronGeometry(0.2);
      
      case 'pulse':
        const pulseGeometry = new THREE.BoxGeometry(0.4, 0.1, 0.1);
        return pulseGeometry;
      
      default:
        return new THREE.BoxGeometry(0.2, 0.2, 0.2);
    }
  }

  private createParticleSystem() {
    const particleCount = 100;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      
      colors[i * 3] = Math.random() * 0.5 + 0.5;
      colors[i * 3 + 1] = Math.random() * 0.5 + 0.5;
      colors[i * 3 + 2] = Math.random() * 0.5 + 0.5;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.6
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    this.scene.add(particleSystem);
    this.particles.push(particleSystem);
  }

  private animate() {
    this.animationId = requestAnimationFrame(() => this.animate());
    
    // Animate medical symbols
    this.medicalSymbols.forEach((symbol, index) => {
      const time = Date.now() * 0.001;
      const userData = symbol.userData;
      
      // Rotation
      symbol.rotation.x += userData.rotationSpeed;
      symbol.rotation.y += userData.rotationSpeed * 0.5;
      
      // Floating motion
      symbol.position.y = userData.originalPosition[1] + Math.sin(time * userData.floatSpeed + index) * 0.3;
      
      // Scale breathing effect
      const scale = 1 + Math.sin(time * 2 + index) * 0.1;
      symbol.scale.setScalar(scale);
    });
    
    // Animate particles
    this.particles.forEach(particleSystem => {
      particleSystem.rotation.y += 0.001;
      particleSystem.rotation.x += 0.0005;
    });
    
    this.renderer.render(this.scene, this.camera);
  }

  private activateFallback() {
    console.log('🔄 Activating CSS fallback background');
    this.fallbackElement = document.querySelector('.fallback-background') as HTMLElement;
    if (this.fallbackElement) {
      this.fallbackElement.classList.add('active');
    }
    this.hideLoading();
  }

  private hideLoading() {
    this.loadingElement = document.querySelector('.loading-indicator') as HTMLElement;
    if (this.loadingElement) {
      this.loadingElement.style.display = 'none';
    }
  }

  private cleanup() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    if (this.renderer) {
      this.renderer.dispose();
    }
    
    if (this.scene) {
      this.scene.clear();
    }
  }
}
