import { Injectable } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { TextPlugin } from 'gsap/TextPlugin';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, TextPlugin);

@Injectable({
  providedIn: 'root'
})
export class GsapAnimationService {

  constructor() { }

  /**
   * Initialize scroll triggers for 3D scene animations
   */
  initScrollTriggers(triggerElement: HTMLElement, scene: any) {
    // Camera movement on scroll
    ScrollTrigger.create({
      trigger: triggerElement,
      start: "top top",
      end: "bottom top",
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;
        if (scene.camera) {
          scene.camera.position.y = progress * 3;
          scene.camera.position.z = 15 - progress * 5;
        }
      }
    });

    // Scene rotation on scroll
    ScrollTrigger.create({
      trigger: triggerElement,
      start: "top center",
      end: "bottom center",
      scrub: 1,
      onUpdate: (self) => {
        if (scene.scene) {
          scene.scene.rotation.y = self.progress * Math.PI * 0.2;
        }
      }
    });

    // Particle movement on scroll
    ScrollTrigger.create({
      trigger: triggerElement,
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
      onUpdate: (self) => {
        if (scene.particles) {
          scene.particles.forEach((particles: any) => {
            particles.position.y = self.progress * 5;
          });
        }
      }
    });
  }

  /**
   * Create a timeline for complex animations
   */
  createTimeline() {
    return gsap.timeline({ defaults: { ease: "power2.out" } });
  }

  /**
   * Animate 3D object with GSAP
   */
  animate3DObject(object: any, properties: any, duration: number = 1) {
    return gsap.to(object, {
      ...properties,
      duration,
      ease: "power2.out"
    });
  }

  /**
   * Create floating animation for 3D objects
   */
  createFloatingAnimation(object: any, amplitude: number = 1, duration: number = 2) {
    return gsap.to(object.position, {
      y: object.position.y + amplitude,
      duration,
      yoyo: true,
      repeat: -1,
      ease: "power1.inOut"
    });
  }

  /**
   * Create rotation animation for 3D objects
   */
  createRotationAnimation(object: any, axis: 'x' | 'y' | 'z' = 'y', duration: number = 10) {
    return gsap.to(object.rotation, {
      [axis]: Math.PI * 2,
      duration,
      repeat: -1,
      ease: "none"
    });
  }

  /**
   * Animate camera movement
   */
  animateCamera(camera: any, position: any, duration: number = 2) {
    return gsap.to(camera.position, {
      ...position,
      duration,
      ease: "power2.out"
    });
  }

  /**
   * Animate particles
   */
  animateParticles(particles: any, duration: number = 30) {
    return gsap.to(particles.rotation, {
      y: Math.PI * 2,
      duration,
      repeat: -1,
      ease: "none"
    });
  }

  /**
   * Animate UI elements with stagger effect
   */
  animateUIElements(elements: HTMLElement[], stagger: number = 0.1) {
    return gsap.fromTo(elements,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger,
        ease: "power2.out"
      }
    );
  }

  /**
   * Create text reveal animation
   */
  animateTextReveal(element: HTMLElement, duration: number = 1.5) {
    return gsap.fromTo(element,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration,
        ease: "power2.out"
      }
    );
  }

  /**
   * Create button hover animations
   */
  createButtonHoverAnimation(button: HTMLElement) {
    gsap.set(button, { transformOrigin: "center" });
    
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
  }

  /**
   * Create parallax effect for background elements
   */
  createParallaxEffect(element: HTMLElement, speed: number = 0.5) {
    ScrollTrigger.create({
      trigger: element,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        gsap.set(element, {
          y: self.progress * speed * 100
        });
      }
    });
  }

  /**
   * Clean up all animations and scroll triggers
   */
  cleanup() {
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    gsap.killTweensOf("*");
  }

  /**
   * Pause all animations
   */
  pauseAll() {
    gsap.globalTimeline.pause();
  }

  /**
   * Resume all animations
   */
  resumeAll() {
    gsap.globalTimeline.resume();
  }
}
