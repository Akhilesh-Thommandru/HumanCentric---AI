/**
 * Voice Service for HumanCentric AI
 * Supports:
 * - Robust, continuous speech recognition (no premature cutoff)
 * - Dialect & language selection (Indian English, US, UK, Telugu, Hindi)
 * - Real-time microphone audio frequency analysis via Web Audio API
 * - Male (KUBERA) & Female (TARA) personas with calibrated pitch, rate, and voice matching
 */

import { VOICE_PERSONAS, getDefaultPersona } from './agentPersonas';

class VoiceService {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.audioContext = null;
    this.analyser = null;
    this.mediaStream = null;
    this.sourceNode = null;
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.selectedVoice = null;
    this.voiceRate = 1.0;
    this.voicePitch = 1.05;
    this.confidenceThreshold = 0.50;
    this.simulatedAnimFrame = null;
    this.currentLanguage = 'en-IN'; // Default Indian English
    this.activePersona = getDefaultPersona();

    this.accumulatedTranscript = '';
    this.currentConfidence = 0.9;

    this.initRecognition();
    this.initVoices();
  }

  initVoices() {
    if (!this.synth) return;
    const updateVoices = () => {
      try {
        const voices = this.synth.getVoices();
        if (!voices || voices.length === 0) return;
        this.matchVoiceForPersona(this.activePersona);
      } catch (e) {
        console.warn("Could not load voices:", e);
      }
    };

    updateVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = updateVoices;
    }
  }

  /**
   * Intelligently selects the best matching system voice for the selected persona
   */
  matchVoiceForPersona(persona) {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    if (!voices || voices.length === 0) return;

    this.activePersona = persona || this.activePersona;
    const isFemale = this.activePersona.gender === 'female';

    // Female voice match candidates
    const femaleVoiceNames = ['zira', 'heera', 'female', 'samantha', 'victoria', 'karen', 'veena', 'priya', 'kalpana', 'geeta', 'natural'];
    // Male voice match candidates
    const maleVoiceNames = ['david', 'george', 'ravi', 'male', 'mark', 'rishi', 'alex', 'daniel', 'richard'];

    let matchedVoice = null;

    if (isFemale) {
      // 1. Try Indian English Female
      matchedVoice = voices.find(v => v.lang.includes('en-IN') && femaleVoiceNames.some(n => v.name.toLowerCase().includes(n)));
      // 2. Try any English Female
      if (!matchedVoice) {
        matchedVoice = voices.find(v => v.lang.startsWith('en') && femaleVoiceNames.some(n => v.name.toLowerCase().includes(n)));
      }
      // 3. Fallback female
      if (!matchedVoice) {
        matchedVoice = voices.find(v => femaleVoiceNames.some(n => v.name.toLowerCase().includes(n)));
      }
    } else {
      // 1. Try Indian English Male
      matchedVoice = voices.find(v => v.lang.includes('en-IN') && (maleVoiceNames.some(n => v.name.toLowerCase().includes(n)) || !femaleVoiceNames.some(n => v.name.toLowerCase().includes(n))));
      // 2. Try any English Male
      if (!matchedVoice) {
        matchedVoice = voices.find(v => v.lang.startsWith('en') && maleVoiceNames.some(n => v.name.toLowerCase().includes(n)));
      }
      // 3. Fallback male
      if (!matchedVoice) {
        matchedVoice = voices.find(v => maleVoiceNames.some(n => v.name.toLowerCase().includes(n)));
      }
    }

    // Default fallback to first voice if no specific match
    this.selectedVoice = matchedVoice || voices[0] || null;
    this.voiceRate = this.activePersona.rate || 1.0;
    this.voicePitch = this.activePersona.pitch || (isFemale ? 1.15 : 0.95);
  }

  setAgentPersona(persona) {
    this.activePersona = persona;
    this.matchVoiceForPersona(persona);
  }

  setRecognitionLanguage(langCode) {
    this.currentLanguage = langCode;
    if (this.recognition) {
      this.recognition.lang = langCode;
    }
  }

  getAvailableVoices() {
    if (!this.synth) return [];
    try {
      return this.synth.getVoices().filter(v => v.lang.startsWith('en') || v.lang.startsWith('hi') || v.lang.startsWith('te'));
    } catch {
      return [];
    }
  }

  setVoice(voiceURI) {
    if (!this.synth) return;
    try {
      const voices = this.synth.getVoices();
      const found = voices.find(v => v.voiceURI === voiceURI);
      if (found) this.selectedVoice = found;
    } catch (e) {
      console.warn("Error setting voice:", e);
    }
  }

  initRecognition() {
    const SpeechRecognition = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    if (SpeechRecognition) {
      try {
        this.recognition = new SpeechRecognition();
        // CRITICAL FIX: continuous must be TRUE so the user is NOT cut off when pausing
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.currentLanguage || 'en-IN';
        this.recognition.maxAlternatives = 3;
      } catch (e) {
        console.warn("Error initializing SpeechRecognition:", e);
        this.recognition = null;
      }
    }
  }

  async startListening({ onTranscriptChange, onFinal, onError, onNoiseDetected, onVisualizerData }) {
    if (this.isListening) {
      this.stopListening();
    }

    this.accumulatedTranscript = '';
    this.currentConfidence = 0.9;
    let micStreamAcquired = false;

    // 1. Setup real microphone capture with acoustic constraints
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            noiseSuppression: true,
            echoCancellation: true,
            autoGainControl: true,
            channelCount: 1,
            sampleRate: 48000
          }
        });
        this.mediaStream = stream;
        micStreamAcquired = true;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.audioContext = new AudioCtx();
          if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
          }
          this.analyser = this.audioContext.createAnalyser();
          this.analyser.fftSize = 64;
          this.sourceNode = this.audioContext.createMediaStreamSource(stream);
          this.sourceNode.connect(this.analyser);

          if (onVisualizerData) {
            const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            const updateVisualizer = () => {
              if (!this.isListening) return;
              this.analyser.getByteFrequencyData(dataArray);
              const sum = dataArray.reduce((acc, val) => acc + val, 0);
              const avg = sum / dataArray.length;
              onVisualizerData(Array.from(dataArray), avg);
              requestAnimationFrame(updateVisualizer);
            };
            requestAnimationFrame(updateVisualizer);
          }
        }
      } catch (micErr) {
        console.warn("Microphone AudioContext stream notice:", micErr);
      }
    }

    // Fallback visualizer if AudioContext was restricted
    if (!micStreamAcquired && onVisualizerData) {
      const simulateVisualizer = () => {
        if (!this.isListening) return;
        const simulated = [];
        for (let i = 0; i < 24; i++) {
          simulated.push(Math.sin(Date.now() / 180 + i) * 16 + 20);
        }
        onVisualizerData(simulated, 28);
        this.simulatedAnimFrame = requestAnimationFrame(simulateVisualizer);
      };
      this.simulatedAnimFrame = requestAnimationFrame(simulateVisualizer);
    }

    if (!this.recognition) {
      this.initRecognition();
    }

    if (!this.recognition) {
      this.isListening = false;
      this.cleanupAudio();
      if (onError) {
        onError("Speech Recognition is not supported by your current browser. Please use Chrome/Edge or type directly below.");
      }
      return;
    }

    this.isListening = true;
    this.recognition.lang = this.currentLanguage || 'en-IN';

    // Store callbacks for stopListening
    this._onFinalCallback = onFinal;

    this.recognition.onresult = (event) => {
      let interim = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        const text = result[0].transcript;
        const conf = result[0].confidence || 0.85;

        if (conf > this.currentConfidence) {
          this.currentConfidence = conf;
        }

        if (result.isFinal) {
          finalChunk += text + ' ';
        } else {
          interim += text;
        }
      }

      if (finalChunk) {
        this.accumulatedTranscript += finalChunk;
      }

      const totalCurrent = (this.accumulatedTranscript + interim).trim();

      // Notify caller of live progress without cutting off!
      if (onTranscriptChange) {
        onTranscriptChange({
          accumulated: this.accumulatedTranscript.trim(),
          interim: interim.trim(),
          fullText: totalCurrent,
          confidence: this.currentConfidence
        });
      }

      // Check noise if low confidence detected
      if (this.currentConfidence < this.confidenceThreshold && totalCurrent.length > 8) {
        if (onNoiseDetected) {
          onNoiseDetected({
            confidence: this.currentConfidence,
            message: "I'm having trouble hearing clearly. Please speak closer to your microphone or reduce background noise."
          });
        }
      }
    };

    this.recognition.onerror = (event) => {
      console.warn("Speech recognition event:", event.error);
      if (event.error === 'no-speech') {
        // Just a pause, don't crash or stop
        return;
      }
      this.isListening = false;
      this.cleanupAudio();
      if (onError) {
        if (event.error === 'not-allowed') {
          onError("Microphone permission was denied. Please allow microphone access in your browser address bar.");
        } else {
          onError(`Microphone notice: ${event.error}. You can also type directly in the field below.`);
        }
      }
    };

    this.recognition.onend = () => {
      // If user is still marked as listening and it closed unexpectedly, auto-restart or finish
      if (this.isListening) {
        // Continuous restart if user hasn't explicitly clicked stop
        try {
          this.recognition.start();
          return;
        } catch (e) {
          this.isListening = false;
        }
      }
      this.cleanupAudio();
      if (this._onFinalCallback && this.accumulatedTranscript.trim()) {
        this._onFinalCallback(this.accumulatedTranscript.trim(), this.currentConfidence);
      }
    };

    try {
      this.recognition.start();
    } catch (err) {
      console.warn("Recognition start warning:", err);
      this.isListening = false;
      this.cleanupAudio();
      if (onError) {
        onError("Microphone is ready. Please tap again to start speaking.");
      }
    }
  }

  stopListening() {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
    }
    this.cleanupAudio();

    // Trigger onFinal with the accumulated transcript
    if (this._onFinalCallback && this.accumulatedTranscript.trim()) {
      const finalResult = this.accumulatedTranscript.trim();
      const conf = this.currentConfidence;
      this._onFinalCallback(finalResult, conf);
      this._onFinalCallback = null;
    }
  }

  cleanupAudio() {
    if (this.simulatedAnimFrame) {
      cancelAnimationFrame(this.simulatedAnimFrame);
      this.simulatedAnimFrame = null;
    }
    if (this.mediaStream) {
      try {
        this.mediaStream.getTracks().forEach(track => track.stop());
      } catch (e) {}
      this.mediaStream = null;
    }
    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        this.audioContext.close();
      } catch (e) {}
      this.audioContext = null;
    }
  }

  /**
   * Speak as the active agent persona (KUBERA or TARA)
   */
  speak(text, { onStart, onEnd, onError } = {}) {
    if (!this.synth) {
      if (onError) onError("Text-to-speech not supported in this browser.");
      return;
    }

    try {
      if (this.synth.speaking || this.synth.pending) {
        this.synth.cancel();
      }
      if (this.synth.paused) {
        this.synth.resume();
      }

      if (!text || text.trim().length === 0) return;

      const utterance = new SpeechSynthesisUtterance(text);
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }
      utterance.rate = this.voiceRate || this.activePersona.rate || 1.0;
      utterance.pitch = this.voicePitch || this.activePersona.pitch || 1.05;

      utterance.onstart = () => {
        if (onStart) onStart();
      };

      utterance.onend = () => {
        if (onEnd) onEnd();
      };

      utterance.onerror = (e) => {
        console.warn("TTS warning:", e);
        if (onEnd) onEnd();
        if (onError) onError(e);
      };

      this.synth.speak(utterance);
    } catch (err) {
      console.warn("SpeechSynthesis error:", err);
      if (onEnd) onEnd();
    }
  }

  stopSpeaking() {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (e) {}
    }
  }
}

export const voiceService = new VoiceService();
