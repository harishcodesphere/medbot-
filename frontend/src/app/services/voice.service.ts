import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface VoiceConfig {
  language: string;
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
}

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class VoiceService {
  private recognition: any;
  private synthesis: SpeechSynthesis;
  private isListening = new BehaviorSubject<boolean>(false);
  private isSpeaking = new BehaviorSubject<boolean>(false);
  private recognitionResult = new BehaviorSubject<SpeechRecognitionResult | null>(null);
  
  private config: VoiceConfig = {
    language: 'en-US',
    voice: 'default',
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0
  };

  constructor() {
    this.initializeSpeechRecognition();
    this.synthesis = window.speechSynthesis;
  }

  private initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window) {
      this.recognition = new (window as any).webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
      this.recognition = new (window as any).SpeechRecognition();
    } else {
      console.warn('Speech recognition not supported in this browser');
      return;
    }

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = this.config.language;
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      this.isListening.next(true);
    };

    this.recognition.onend = () => {
      this.isListening.next(false);
    };

    this.recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        const confidence = event.results[i][0].confidence;

        if (event.results[i].isFinal) {
          finalTranscript += transcript;
          this.recognitionResult.next({
            transcript: finalTranscript,
            confidence: confidence,
            isFinal: true
          });
        } else {
          interimTranscript += transcript;
          this.recognitionResult.next({
            transcript: interimTranscript,
            confidence: confidence,
            isFinal: false
          });
        }
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      this.isListening.next(false);
    };
  }

  // Speech Recognition Methods
  startListening(): Observable<SpeechRecognitionResult | null> {
    if (this.recognition) {
      this.recognition.start();
    }
    return this.recognitionResult.asObservable();
  }

  stopListening() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  isCurrentlyListening(): Observable<boolean> {
    return this.isListening.asObservable();
  }

  // Speech Synthesis Methods
  speak(text: string, options?: Partial<VoiceConfig>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synthesis) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Cancel any ongoing speech
      this.synthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Apply configuration
      const config = { ...this.config, ...options };
      utterance.lang = config.language;
      utterance.rate = config.rate;
      utterance.pitch = config.pitch;
      utterance.volume = config.volume;

      // Try to set specific voice
      if (config.voice !== 'default') {
        const voices = this.synthesis.getVoices();
        const selectedVoice = voices.find(voice => 
          voice.name.includes(config.voice) || 
          voice.lang.includes(config.language)
        );
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

      utterance.onstart = () => {
        this.isSpeaking.next(true);
      };

      utterance.onend = () => {
        this.isSpeaking.next(false);
        resolve();
      };

      utterance.onerror = (event) => {
        this.isSpeaking.next(false);
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      this.synthesis.speak(utterance);
    });
  }

  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.isSpeaking.next(false);
    }
  }

  isCurrentlySpeaking(): Observable<boolean> {
    return this.isSpeaking.asObservable();
  }

  // Configuration Methods
  updateConfig(config: Partial<VoiceConfig>) {
    this.config = { ...this.config, ...config };
    if (this.recognition) {
      this.recognition.lang = this.config.language;
    }
  }

  getConfig(): VoiceConfig {
    return { ...this.config };
  }

  getAvailableVoices(): SpeechSynthesisVoice[] {
    return this.synthesis.getVoices();
  }

  // Medical-specific voice commands
  speakMedicalInstructions(instructions: string[]) {
    const text = instructions.join('. ');
    return this.speak(text, { rate: 0.8, pitch: 1.1 });
  }

  speakPatientAlert(patientName: string, alert: string) {
    const text = `Alert: ${patientName}. ${alert}`;
    return this.speak(text, { rate: 0.9, pitch: 1.2, volume: 0.9 });
  }

  speakTriageResult(patientName: string, triageLevel: string, reasoning: string) {
    const text = `Triage complete for ${patientName}. Priority level: ${triageLevel}. ${reasoning}`;
    return this.speak(text, { rate: 0.8, pitch: 1.0 });
  }

  // Utility Methods
  isSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  isSynthesisSupported(): boolean {
    return 'speechSynthesis' in window;
  }
}
