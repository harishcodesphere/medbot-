import { Injectable } from '@angular/core';
import { gsap } from 'gsap';

@Injectable({
  providedIn: 'root'
})
export class AnimationService {
  private isGsapAvailable = false;

  constructor() {
    this.checkGsapAvailability();
  }

  private checkGsapAvailability(): void {
    try {
      if (typeof gsap !== 'undefined' && gsap) {
        this.isGsapAvailable = true;
      }
    } catch (error) {
      console.warn('GSAP not available:', error);
      this.isGsapAvailable = false;
    }
  }

  /**
   * Check if GSAP is available for animations
   */
  public isAvailable(): boolean {
    return this.isGsapAvailable;
  }

  /**
   * Animate elements with fade in from bottom effect
   */
  public fadeInUp(selector: string | Element[], options: {
    duration?: number;
    delay?: number;
    stagger?: number;
    y?: number;
    onComplete?: () => void;
  } = {}): void {
    if (!this.isGsapAvailable) {
      console.log('GSAP not available, skipping fadeInUp animation');
      return;
    }

    const {
      duration = 0.8,
      delay = 0,
      stagger = 0.1,
      y = 50,
      onComplete
    } = options;

    // Ensure elements are visible first
    gsap.set(selector, { opacity: 1 });

    gsap.from(selector, {
      duration,
      delay,
      y,
      opacity: 0,
      stagger,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(selector, { opacity: 1 });
        if (onComplete) onComplete();
      }
    });
  }

  /**
   * Animate elements with fade in effect
   */
  public fadeIn(selector: string | Element[], options: {
    duration?: number;
    delay?: number;
    stagger?: number;
    onComplete?: () => void;
  } = {}): void {
    if (!this.isGsapAvailable) {
      console.log('GSAP not available, skipping fadeIn animation');
      return;
    }

    const {
      duration = 0.6,
      delay = 0,
      stagger = 0,
      onComplete
    } = options;

    // Ensure elements are visible first
    gsap.set(selector, { opacity: 1 });

    gsap.from(selector, {
      duration,
      delay,
      opacity: 0,
      stagger,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(selector, { opacity: 1 });
        if (onComplete) onComplete();
      }
    });
  }

  /**
   * Animate tab content changes
   */
  public animateTabChange(selector: string | Element[], options: {
    duration?: number;
    y?: number;
    onComplete?: () => void;
  } = {}): void {
    if (!this.isGsapAvailable) {
      console.log('GSAP not available, skipping tab change animation');
      return;
    }

    const {
      duration = 0.4,
      y = 20,
      onComplete
    } = options;

    // Ensure content is visible first
    gsap.set(selector, { opacity: 1 });

    gsap.from(selector, {
      duration,
      y,
      opacity: 0,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(selector, { opacity: 1 });
        if (onComplete) onComplete();
      }
    });
  }

  /**
   * Animate elements with scale effect
   */
  public scaleIn(selector: string | Element[], options: {
    duration?: number;
    delay?: number;
    scale?: number;
    stagger?: number;
    onComplete?: () => void;
  } = {}): void {
    if (!this.isGsapAvailable) {
      console.log('GSAP not available, skipping scaleIn animation');
      return;
    }

    const {
      duration = 0.6,
      delay = 0,
      scale = 0.8,
      stagger = 0.1,
      onComplete
    } = options;

    // Ensure elements are visible first
    gsap.set(selector, { opacity: 1, scale: 1 });

    gsap.from(selector, {
      duration,
      delay,
      scale,
      opacity: 0,
      stagger,
      ease: 'back.out(1.7)',
      onComplete: () => {
        gsap.set(selector, { opacity: 1, scale: 1 });
        if (onComplete) onComplete();
      }
    });
  }

  /**
   * Create a timeline for complex animations
   */
  public createTimeline(): any {
    if (!this.isGsapAvailable) {
      console.log('GSAP not available, returning mock timeline');
      return {
        from: () => this,
        to: () => this,
        set: () => this,
        play: () => this,
        pause: () => this,
        reverse: () => this,
        kill: () => this
      };
    }

    return gsap.timeline();
  }

  /**
   * Set properties on elements
   */
  public set(selector: string | Element[], properties: any): void {
    if (!this.isGsapAvailable) {
      return;
    }

    gsap.set(selector, properties);
  }

  /**
   * Kill all animations on specific elements
   */
  public killAnimations(selector: string | Element[]): void {
    if (!this.isGsapAvailable) {
      return;
    }

    gsap.killTweensOf(selector);
  }
}
