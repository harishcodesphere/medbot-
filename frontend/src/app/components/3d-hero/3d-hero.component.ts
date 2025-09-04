import { Component, ElementRef, AfterViewInit, ViewChild, OnDestroy, HostListener } from '@angular/core';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { GsapAnimationService } from '../../services/gsap-animation.service';

@Component({
  selector: 'app-3d-hero',
  standalone: true,
  template: `
    <div class="relative w-full h-full overflow-hidden">
      <canvas #canvas3d class="w-full h-full block"></canvas>
      
      <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div class="text-center text-white z-10">
          <h1 class="text-6xl md:text-8xl font-bold mb-4 opacity-0" #heroTitle>
            <span class="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              MedAssist
            </span>
          </h1>
          <p class="text-xl md:text-2xl text-gray-300 mb-8 opacity-0" #heroSubtitle>
            AI-Powered Emergency Triage System
          </p>

        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
    
    canvas {
      display: block;
      width: 100% !important;
      height: 100% !important;
    }
  `]
})
export class ThreeDHeroComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas3d', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('heroTitle', { static: true }) heroTitle!: ElementRef<HTMLElement>;
  @ViewChild('heroSubtitle', { static: true }) heroSubtitle!: ElementRef<HTMLElement>;


  constructor(private gsapService: GsapAnimationService) {}

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animationId: number = 0;
  private particles: THREE.Points[] = [];
  private medicalObjects: THREE.Mesh[] = [];
  private mouseX: number = 0;
  private mouseY: number = 0;

  ngAfterViewInit() {
    this.initThree();
    this.createMedicalScene();
    this.animate();
    this.initGSAPAnimations();
    this.initScrollTriggers();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animationId);
    this.renderer?.dispose();
    this.gsapService.cleanup();
  }

  @HostListener('window:resize')
  onWindowResize() {
    if (this.camera && this.renderer) {
      const container = this.canvasRef.nativeElement.parentElement;
      const width = container?.clientWidth || window.innerWidth;
      const height = container?.clientHeight || window.innerHeight;
      
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    }
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    this.mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  private initThree() {
    const canvas = this.canvasRef.nativeElement;
    const container = canvas.parentElement;
    const width = container?.clientWidth || window.innerWidth;
    const height = container?.clientHeight || window.innerHeight;
    
    this.renderer = new THREE.WebGLRenderer({ 
      canvas, 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0a0a0a, 10, 50);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    this.camera.position.set(0, 0, 15);

    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);

    const pointLight1 = new THREE.PointLight(0x3b82f6, 1, 20);
    pointLight1.position.set(-5, 5, 5);
    this.scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 1, 20);
    pointLight2.position.set(5, -5, 5);
    this.scene.add(pointLight2);
  }

  private createMedicalScene() {
    this.createDNAHelix();
    this.createMedicalSymbols();
    this.createParticleSystem();
  }

  private createDNAHelix() {
    const dnaGroup = new THREE.Group();
    const radius = 2;
    const height = 8;
    const segments = 50;

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 4;
      const y = (i / segments) * height - height / 2;
      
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
    }

    this.scene.add(dnaGroup);
    this.medicalObjects.push(dnaGroup as any);

    gsap.to(dnaGroup.rotation, {
      y: Math.PI * 2,
      duration: 20,
      repeat: -1,
      ease: "none"
    });
  }

  private createMedicalSymbols() {
    const symbols = [
      { geometry: new THREE.SphereGeometry(0.3), color: 0xff6b6b, position: [-3, 2, 0] },
      { geometry: new THREE.SphereGeometry(0.3), color: 0x4ecdc4, position: [3, -2, 0] },
      { geometry: new THREE.BoxGeometry(0.4, 0.4, 0.4), color: 0x45b7d1, position: [0, 3, 0] }
    ];

    symbols.forEach((symbol, index) => {
      const material = new THREE.MeshPhongMaterial({ color: symbol.color });
      const mesh = new THREE.Mesh(symbol.geometry, material);
      mesh.position.set(symbol.position[0], symbol.position[1], symbol.position[2]);
      mesh.castShadow = true;
      
      this.scene.add(mesh);
      this.medicalObjects.push(mesh);

      gsap.to(mesh.rotation, {
        x: Math.PI * 2,
        y: Math.PI * 2,
        duration: 8 + index * 2,
        repeat: -1,
        ease: "none"
      });

      gsap.to(mesh.position, {
        y: symbol.position[1] + 1,
        duration: 3 + index,
        yoyo: true,
        repeat: -1,
        ease: "power1.inOut"
      });
    });
  }

  private createParticleSystem() {
    const particleCount = 200;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      colors[i * 3] = Math.random() * 0.5 + 0.5;
      colors[i * 3 + 1] = Math.random() * 0.5 + 0.5;
      colors[i * 3 + 2] = 1;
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

    gsap.to(particles.rotation, {
      y: Math.PI * 2,
      duration: 30,
      repeat: -1,
      ease: "none"
    });
  }

  private animate = () => {
    this.animationId = requestAnimationFrame(this.animate);

    this.camera.position.x += (this.mouseX * 2 - this.camera.position.x) * 0.02;
    this.camera.position.y += (-this.mouseY * 2 - this.camera.position.y) * 0.02;
    this.camera.lookAt(this.scene.position);

    this.particles.forEach(particles => {
      particles.rotation.y += 0.001;
    });

    this.renderer.render(this.scene, this.camera);
  };

  private initGSAPAnimations() {
    this.gsapService.animateTextReveal(this.heroTitle.nativeElement, 1.5);
    
    gsap.fromTo(this.heroSubtitle.nativeElement,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1.5,
        delay: 1,
        ease: "power2.out"
      }
    );



    this.gsapService.animateCamera(this.camera, { z: 12 }, 2);
  }

  private initScrollTriggers() {
    this.gsapService.initScrollTriggers(this.canvasRef.nativeElement, {
      camera: this.camera,
      scene: this.scene,
      particles: this.particles
    });
  }
}
