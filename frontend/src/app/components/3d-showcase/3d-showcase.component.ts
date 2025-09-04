import { Component, ElementRef, AfterViewInit, ViewChild, OnDestroy, HostListener, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { GsapAnimationService } from '../../services/gsap-animation.service';

@Component({
  selector: 'app-3d-showcase',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full h-full overflow-hidden">
      <canvas #canvas3d class="w-full h-full block"></canvas>
      
      <!-- Interactive Controls -->
      <div class="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button 
          (click)="resetCamera()"
          class="px-4 py-2 bg-white/10 backdrop-blur-lg text-white rounded-lg border border-white/20 hover:bg-white/20 transition-all">
          Reset View
        </button>
        <button 
          (click)="toggleAnimation()"
          class="px-4 py-2 bg-white/10 backdrop-blur-lg text-white rounded-lg border border-white/20 hover:bg-white/20 transition-all">
          {{ isAnimating ? 'Pause' : 'Play' }}
        </button>
      </div>

      <!-- Performance Info -->
      <div class="absolute bottom-4 left-4 z-20 text-white text-sm bg-black/20 backdrop-blur-sm px-3 py-2 rounded-lg">
        FPS: {{ fps | number:'1.0-0' }}
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100vh;
      overflow: hidden;
    }
  `]
})
export class ThreeDShowcaseComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas3d', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animationId: number = 0;
  private particles: THREE.Points[] = [];
  private medicalObjects: THREE.Mesh[] = [];
  private mouseX: number = 0;
  private mouseY: number = 0;
  isAnimating = true;
  fps = 60;
  private frameCount = 0;
  private lastTime = 0;

  constructor(
    private gsapService: GsapAnimationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngAfterViewInit() {
    this.initThree();
    this.createMedicalScene();
    
    // Run the animation loop outside of Angular's change detection
    this.ngZone.runOutsideAngular(() => {
      this.animate();
    });
    
    this.initScrollTriggers();
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    }
    this.renderer?.dispose();
    this.gsapService.cleanup();
  }

  @HostListener('window:resize')
  onWindowResize() {
    if (this.camera && this.renderer) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    this.mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  resetCamera() {
    this.gsapService.animateCamera(this.camera, { x: 0, y: 0, z: 15 }, 2);
  }

  toggleAnimation() {
    this.isAnimating = !this.isAnimating;
    if (this.isAnimating) {
      // Run animation outside Angular zone
      this.ngZone.runOutsideAngular(() => {
        this.animate();
      });
    } else {
      // Cancel the animation loop when paused
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = 0;
      }
    }
  }

  private initThree() {
    const canvas = this.canvasRef.nativeElement;
    
    this.renderer = new THREE.WebGLRenderer({ 
      canvas, 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0a0a0a, 10, 50);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 0, 15);

    // Enhanced lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);

    // Colored point lights for dramatic effect
    const pointLight1 = new THREE.PointLight(0x3b82f6, 1, 20);
    pointLight1.position.set(-5, 5, 5);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 1, 20);
    pointLight2.position.set(5, -5, 5);
    this.scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0x8b5cf6, 0.8, 15);
    pointLight3.position.set(0, 8, 0);
    this.scene.add(pointLight3);
  }

  private createMedicalScene() {
    this.createDNAHelix();
    this.createMedicalSymbols();
    this.createParticleSystem();
    this.createGeometricShapes();
    this.createBrainHologram();
  }

  private createDNAHelix() {
    const dnaGroup = new THREE.Group();
    const radius = 2;
    const height = 8;
    const segments = 50;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 4;
      const y = (i / segments) * height - height / 2;
      
      // Create base pairs with different colors
      const geometry1 = new THREE.SphereGeometry(0.1, 8, 8);
      const material1 = new THREE.MeshPhongMaterial({ color: 0x3b82f6 });
      const sphere1 = new THREE.Mesh(geometry1, material1);
      sphere1.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      );
      sphere1.castShadow = true;
      dnaGroup.add(sphere1);

      const geometry2 = new THREE.SphereGeometry(0.1, 8, 8);
      const material2 = new THREE.MeshPhongMaterial({ color: 0x06b6d4 });
      const sphere2 = new THREE.Mesh(geometry2, material2);
      sphere2.position.set(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius
      );
      sphere2.castShadow = true;
      dnaGroup.add(sphere2);

      // Create connecting lines
      if (i < segments - 1) {
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
          sphere1.position,
          sphere2.position
        ]);
        const lineMaterial = new THREE.LineBasicMaterial({ 
          color: 0xffffff, 
          opacity: 0.3, 
          transparent: true 
        });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        dnaGroup.add(line);
      }
    }

    this.scene.add(dnaGroup);
    this.medicalObjects.push(dnaGroup as any);

    // Animate DNA rotation
    this.gsapService.createRotationAnimation(dnaGroup, 'y', 20);
  }

  private createMedicalSymbols() {
    const symbols = [
      { geometry: new THREE.SphereGeometry(0.3), color: 0xff6b6b, position: [-3, 2, 0] },
      { geometry: new THREE.SphereGeometry(0.3), color: 0x4ecdc4, position: [3, -2, 0] },
      { geometry: new THREE.BoxGeometry(0.4, 0.4, 0.4), color: 0x45b7d1, position: [0, 3, 0] },
      { geometry: new THREE.OctahedronGeometry(0.25), color: 0x8b5cf6, position: [-2, -3, 0] },
      { geometry: new THREE.TetrahedronGeometry(0.3), color: 0xec4899, position: [2, 1, 0] }
    ];

    symbols.forEach((symbol, index) => {
      const material = new THREE.MeshPhongMaterial({ color: symbol.color });
      const mesh = new THREE.Mesh(symbol.geometry, material);
      mesh.position.set(symbol.position[0], symbol.position[1], symbol.position[2]);
      mesh.castShadow = true;
      
      this.scene.add(mesh);
      this.medicalObjects.push(mesh);

      // Create rotation animation
      this.gsapService.createRotationAnimation(mesh, 'y', 8 + index * 2);

      // Create floating animation
      this.gsapService.createFloatingAnimation(mesh, 1, 3 + index);
    });
  }

  private createParticleSystem() {
    const particleCount = 300;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;

      // Create gradient colors
      colors[i * 3] = Math.random() * 0.5 + 0.5; // Red
      colors[i * 3 + 1] = Math.random() * 0.5 + 0.5; // Green
      colors[i * 3 + 2] = 1; // Blue
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.8
    });

    const particles = new THREE.Points(geometry, material);
    this.scene.add(particles);
    this.particles.push(particles);

    // Animate particles
    this.gsapService.animateParticles(particles, 30);
  }

  private createGeometricShapes() {
    const shapes = [
      { geometry: new THREE.OctahedronGeometry(0.5), color: 0x8b5cf6, position: [-4, 0, 0] },
      { geometry: new THREE.TetrahedronGeometry(0.4), color: 0xec4899, position: [4, 0, 0] },
      { geometry: new THREE.IcosahedronGeometry(0.3), color: 0x10b981, position: [0, -4, 0] },
      { geometry: new THREE.DodecahedronGeometry(0.35), color: 0xf59e0b, position: [0, 4, 0] }
    ];

    shapes.forEach((shape, index) => {
      const material = new THREE.MeshPhongMaterial({ 
        color: shape.color,
        transparent: true,
        opacity: 0.7
      });
      const mesh = new THREE.Mesh(shape.geometry, material);
      mesh.position.set(shape.position[0], shape.position[1], shape.position[2]);
      mesh.castShadow = true;
      
      this.scene.add(mesh);
      this.medicalObjects.push(mesh);

      // Create complex rotation animation
      this.gsapService.createRotationAnimation(mesh, 'x', 10 + index * 3);
      this.gsapService.createRotationAnimation(mesh, 'z', 15 + index * 2);
    });
  }

  private createBrainHologram() {
    const brainGroup = new THREE.Group();

    // Create brain shape using multiple spheres
    const brainGeometry = new THREE.SphereGeometry(1, 16, 16);
    const brainMaterial = new THREE.MeshPhongMaterial({
      color: 0x9932cc,
      transparent: true,
      opacity: 0.7,
      emissive: 0x331144
    });

    for (let i = 0; i < 8; i++) {
      const brainPart = new THREE.Mesh(brainGeometry, brainMaterial);
      brainPart.position.set(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8
      );
      brainPart.scale.set(
        0.2 + Math.random() * 0.3,
        0.2 + Math.random() * 0.3,
        0.2 + Math.random() * 0.3
      );
      brainGroup.add(brainPart);
    }

    brainGroup.position.set(4, 3, -2);
    this.scene.add(brainGroup);
    this.medicalObjects.push(brainGroup as any);

    // Animate brain hologram
    this.gsapService.createRotationAnimation(brainGroup, 'y', 10);
    
    gsap.to(brainGroup.position, {
      y: 5,
      duration: 3,
      ease: "power2.inOut",
      yoyo: true,
      repeat: -1
    });
  }

  private animate = () => {
    if (!this.isAnimating) return;

    this.animationId = requestAnimationFrame(this.animate);

    // Calculate FPS (update every 2 seconds to reduce change detection calls)
    this.frameCount++;
    const currentTime = performance.now();
    if (currentTime - this.lastTime >= 2000) {
      this.fps = Math.round(this.frameCount / 2); // Average FPS over 2 seconds
      this.frameCount = 0;
      this.lastTime = currentTime;
      
      // Trigger change detection for FPS updates from outside Angular zone
      this.ngZone.run(() => {
        this.cdr.detectChanges();
      });
    }

    // Smooth camera movement based on mouse
    this.camera.position.x += (this.mouseX * 3 - this.camera.position.x) * 0.02;
    this.camera.position.y += (-this.mouseY * 3 - this.camera.position.y) * 0.02;
    this.camera.lookAt(this.scene.position);

    // Animate particles
    this.particles.forEach(particles => {
      particles.rotation.y += 0.001;
    });

    this.renderer.render(this.scene, this.camera);
  };

  private initScrollTriggers() {
    this.gsapService.initScrollTriggers(this.canvasRef.nativeElement, {
      camera: this.camera,
      scene: this.scene,
      particles: this.particles
    });
  }
}
