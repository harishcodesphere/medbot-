import { Component, ElementRef, AfterViewInit, ViewChild, OnDestroy, HostListener } from '@angular/core';
import * as THREE from 'three';
import { gsap } from 'gsap';

@Component({
  selector: 'app-3d-logo',
  standalone: true,
  template: `
    <div class="logo-container" #logoContainer>
      <canvas #logoCanvas class="w-full h-full"></canvas>
    </div>
  `,
  styles: [`
    .logo-container {
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
    }
    
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `]
})
export class ThreeDLogoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('logoContainer', { static: true }) logoContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('logoCanvas', { static: true }) logoCanvas!: ElementRef<HTMLCanvasElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animationId!: number;
  private logoGroup!: THREE.Group;
  private mouseX = 0;
  private mouseY = 0;

  ngAfterViewInit() {
    this.initThree();
    this.createLogo();
    this.animate();
    this.setupEventListeners();
  }

  ngOnDestroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  private initThree() {
    const container = this.logoContainer.nativeElement;
    const canvas = this.logoCanvas.nativeElement;
    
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

    // Point light for dramatic effect
    const pointLight = new THREE.PointLight(0xff6b6b, 0.5, 100);
    pointLight.position.set(-5, 5, 5);
    this.scene.add(pointLight);

    const pointLight2 = new THREE.PointLight(0x4ecdc4, 0.5, 100);
    pointLight2.position.set(5, -5, 5);
    this.scene.add(pointLight2);
  }

  private createLogo() {
    this.logoGroup = new THREE.Group();

    // Create the Y-shaped icon
    this.createYIcon();
    
    // Create the text elements
    this.createTextElements();

    this.scene.add(this.logoGroup);

    // Initial animation
    this.logoGroup.position.y = -0.5;
    this.logoGroup.rotation.x = -0.1;
  }

  private createYIcon() {
    const yGroup = new THREE.Group();

    // Create the Y shape using custom geometry with proper Y structure
    this.createYShape(yGroup);
    
    // Add the head circle with target effect
    this.createHeadCircle(yGroup);

    this.logoGroup.add(yGroup);
  }

  private createYShape(yGroup: THREE.Group) {
    // Create the main Y structure using multiple geometries
    
    // Left arm (red)
    const leftArmGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8);
    const leftArmMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const leftArm = new THREE.Mesh(leftArmGeometry, leftArmMaterial);
    leftArm.position.set(-0.3, 0.1, 0);
    leftArm.rotation.z = Math.PI / 6; // 30 degrees
    yGroup.add(leftArm);

    // Right arm (blue)
    const rightArmGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8);
    const rightArmMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.9
    });
    const rightArm = new THREE.Mesh(rightArmGeometry, rightArmMaterial);
    rightArm.position.set(0.3, 0.1, 0);
    rightArm.rotation.z = -Math.PI / 6; // -30 degrees
    yGroup.add(rightArm);

    // Center stem
    const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8);
    const stemMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    stem.position.set(0, -0.2, 0);
    yGroup.add(stem);

    // Add connecting joints
    this.addYJoints(yGroup);
  }

  private addYJoints(yGroup: THREE.Group) {
    // Left joint
    const leftJointGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const leftJointMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const leftJoint = new THREE.Mesh(leftJointGeometry, leftJointMaterial);
    leftJoint.position.set(-0.15, 0.2, 0);
    yGroup.add(leftJoint);

    // Right joint
    const rightJointGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const rightJointMaterial = new THREE.MeshLambertMaterial({ 
      color: 0x4ecdc4,
      transparent: true,
      opacity: 0.9
    });
    const rightJoint = new THREE.Mesh(rightJointGeometry, rightJointMaterial);
    rightJoint.position.set(0.15, 0.2, 0);
    yGroup.add(rightJoint);

    // Center joint
    const centerJointGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const centerJointMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xffffff,
      transparent: true,
      opacity: 0.9
    });
    const centerJoint = new THREE.Mesh(centerJointGeometry, centerJointMaterial);
    centerJoint.position.set(0, 0.1, 0);
    yGroup.add(centerJoint);
  }

  private createHeadCircle(yGroup: THREE.Group) {
    // Outer circle (red)
    const outerGeometry = new THREE.CircleGeometry(0.2, 32);
    const outerMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.9
    });
    const outerCircle = new THREE.Mesh(outerGeometry, outerMaterial);
    outerCircle.position.set(0, 0.5, 0.01);
    yGroup.add(outerCircle);

    // Inner circle (darker red for target effect)
    const innerGeometry = new THREE.CircleGeometry(0.1, 32);
    const innerMaterial = new THREE.MeshLambertMaterial({ 
      color: 0xcc0000,
      transparent: true,
      opacity: 0.9
    });
    const innerCircle = new THREE.Mesh(innerGeometry, innerMaterial);
    innerCircle.position.set(0, 0.5, 0.02);
    yGroup.add(innerCircle);

    // Add subtle glow effect
    const glowGeometry = new THREE.CircleGeometry(0.25, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xff6b6b,
      transparent: true,
      opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.set(0, 0.5, 0);
    yGroup.add(glow);
  }



  private createTextElements() {
    // Create "Yantrika" text with split colors
    this.createSplitColorText('Yantrika', 0.5, 0.3, 0.15);
    
    // Create "MEDASSIST" text in blue
    this.createText('MEDASSIST', 0.5, -0.2, 0.1, 0x4ecdc4);
    
    // Add subtle star watermark
    this.createStarWatermark();
  }



  private createSplitColorText(text: string, x: number, y: number, size: number) {
    const textGroup = new THREE.Group();
    
    const letters = text.split('');
    letters.forEach((letter, index) => {
      if (letter === ' ') return;
      
      // Create letter with split colors (red top, blue bottom)
      const letterGeometry = new THREE.BoxGeometry(size * 0.6, size, size * 0.1);
      
      // Top half (red)
      const topMaterial = new THREE.MeshLambertMaterial({ 
        color: 0xff6b6b,
        transparent: true,
        opacity: 0.9
      });
      const topMesh = new THREE.Mesh(letterGeometry, topMaterial);
      topMesh.position.set(
        x + (index - letters.length / 2) * size * 0.8,
        y + size * 0.25,
        0.01
      );
      topMesh.scale.y = 0.5;
      topMesh.position.y += size * 0.25;
      textGroup.add(topMesh);
      
      // Bottom half (blue)
      const bottomMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x4ecdc4,
        transparent: true,
        opacity: 0.9
      });
      const bottomMesh = new THREE.Mesh(letterGeometry, bottomMaterial);
      bottomMesh.position.set(
        x + (index - letters.length / 2) * size * 0.8,
        y - size * 0.25,
        0.01
      );
      bottomMesh.scale.y = 0.5;
      bottomMesh.position.y -= size * 0.25;
      textGroup.add(bottomMesh);
    });
    
    this.logoGroup.add(textGroup);
  }

  private createText(text: string, x: number, y: number, size: number, color: number) {
    const textGroup = new THREE.Group();
    
    const letters = text.split('');
    letters.forEach((letter, index) => {
      if (letter === ' ') return;
      
      const letterGeometry = new THREE.BoxGeometry(size * 0.6, size, size * 0.1);
      const letterMaterial = new THREE.MeshLambertMaterial({ 
        color: color,
        transparent: true,
        opacity: 0.9
      });
      const letterMesh = new THREE.Mesh(letterGeometry, letterMaterial);
      
      letterMesh.position.set(
        x + (index - letters.length / 2) * size * 0.8,
        y,
        0
      );
      
      textGroup.add(letterMesh);
    });
    
    this.logoGroup.add(textGroup);
  }

  private createStarWatermark() {
    // Create a subtle four-pointed star in the bottom right
    const starGeometry = new THREE.ConeGeometry(0.05, 0.1, 4);
    const starMaterial = new THREE.MeshBasicMaterial({ 
      color: 0x888888,
      transparent: true,
      opacity: 0.3
    });
    const star = new THREE.Mesh(starGeometry, starMaterial);
    star.position.set(1.5, -1.5, 0);
    star.rotation.z = Math.PI / 4;
    this.logoGroup.add(star);
  }



  private animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    const time = Date.now() * 0.001;

    // Subtle rotation and floating animation
    this.logoGroup.rotation.y += 0.003;
    this.logoGroup.rotation.x = Math.sin(time) * 0.05 - 0.1;
    this.logoGroup.position.y = -0.5 + Math.sin(time * 0.5) * 0.1;

    // Mouse interaction with damping
    this.logoGroup.rotation.y += (this.mouseX * 0.1 - this.logoGroup.rotation.y) * 0.02;
    this.logoGroup.rotation.x += (this.mouseY * 0.1 - this.logoGroup.rotation.x) * 0.02;

    // Animate individual elements
    this.animateLogoElements(time);

    this.renderer.render(this.scene, this.camera);
  }

  private animateLogoElements(time: number) {
    // Animate the Y icon elements
    const yGroup = this.logoGroup.children[0];
    if (yGroup) {
      // Subtle pulsing for the head circle
      const headCircle = yGroup.children.find(child => child.position.y > 0.4);
      if (headCircle) {
        headCircle.scale.setScalar(1 + Math.sin(time * 2) * 0.1);
      }
    }
  }

  private setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize());
  }

  private onWindowResize() {
    const container = this.logoContainer.nativeElement;
    
    this.camera.aspect = container.clientWidth / container.clientHeight;
    this.camera.updateProjectionMatrix();
    
    this.renderer.setSize(container.clientWidth, container.clientHeight);
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    const container = this.logoContainer.nativeElement;
    const rect = container.getBoundingClientRect();
    
    this.mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  // Public method to trigger entrance animation
  public playEntranceAnimation() {
    gsap.fromTo(this.logoGroup.scale,
      { x: 0, y: 0, z: 0 },
      { 
        x: 1, 
        y: 1, 
        z: 1, 
        duration: 1.5, 
        ease: "elastic.out(1, 0.8)" 
      }
    );

    gsap.fromTo(this.logoGroup.rotation,
      { x: -Math.PI, y: Math.PI, z: 0 },
      { 
        x: -0.1, 
        y: 0, 
        z: 0, 
        duration: 1.2, 
        ease: "power2.out" 
      }
    );
  }
}
