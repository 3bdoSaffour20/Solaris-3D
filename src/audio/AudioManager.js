// src/audio/AudioManager.js
/**
 * AudioManager — optional space-themed ambient audio and interface SFX.
 *
 * Disabled by default. No autoplay without user interaction: the
 * AudioContext is initialized lazily on the first page interaction and the
 * ambient drone only starts when the user explicitly enables sound. Audio is
 * entirely separate from the core simulation (pause/resume are exposed for
 * the simulation to call).
 */
export class AudioManager {
  constructor() {
    this.enabled = false;
    this.context = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.uiGain = null;
    this.ambientOscillators = [];
    this.ambientStarted = false;

    this._bindGestureListeners();
  }

  // Capture the first user interaction so the AudioContext can be resumed
  // later (browsers block audio that starts without a gesture).
  _bindGestureListeners() {
    const once = () => {
      this._ensureContext();
      window.removeEventListener("pointerdown", once);
      window.removeEventListener("keydown", once);
    };
    window.addEventListener("pointerdown", once, { capture: true, passive: true });
    window.addEventListener("keydown", once, { capture: true });
  }

  _ensureContext() {
    if (this.context) return this.context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;

    this.context = new AudioContext();

    this.masterGain = this.context.createGain();
    this.masterGain.connect(this.context.destination);
    this.masterGain.gain.value = this.enabled ? 1 : 0;

    this.ambientGain = this.context.createGain();
    this.ambientGain.gain.value = 0.25;
    this.ambientGain.connect(this.masterGain);

    this.uiGain = this.context.createGain();
    this.uiGain.gain.value = 0.12;
    this.uiGain.connect(this.masterGain);

    return this.context;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain) {
      this.masterGain.gain.value = this.enabled ? 1 : 0;
    }
    if (this.enabled && this.context) {
      this._startAmbient();
    } else if (!this.enabled) {
      this.stopAmbient();
    }
    return this.enabled;
  }

  enable() {
    if (this.enabled) return this.enabled;
    this.enabled = true;
    if (this.masterGain) this.masterGain.gain.value = 1;
    if (this.context) this._startAmbient();
    return this.enabled;
  }

  disable() {
    if (!this.enabled) return this.enabled;
    this.enabled = false;
    if (this.masterGain) this.masterGain.gain.value = 0;
    this.stopAmbient();
    return this.enabled;
  }

  isEnabled() {
    return this.enabled;
  }

  _startAmbient() {
    if (this.ambientStarted || !this.context || !this.enabled) return;
    const { context } = this;

    if (context.state === "suspended") {
      context.resume();
    }

    // Low, rumbling space drone.
    const drone = context.createOscillator();
    drone.type = "sawtooth";
    drone.frequency.value = 55;
    const droneGain = context.createGain();
    droneGain.gain.value = 0.018;
    drone.connect(droneGain);

    // Subtle high shimmer for depth.
    const shimmer = context.createOscillator();
    shimmer.type = "sine";
    shimmer.frequency.value = 220;
    const shimmerGain = context.createGain();
    shimmerGain.gain.value = 0.009;
    shimmer.connect(shimmerGain);

    const filter = context.createBiquadFilter
      ? context.createBiquadFilter()
      : null;
    if (filter) {
      filter.type = "lowpass";
      filter.frequency.value = 400;
      droneGain.connect(filter);
      shimmerGain.connect(filter);
      filter.connect(this.ambientGain);
    } else {
      droneGain.connect(this.ambientGain);
      shimmerGain.connect(this.ambientGain);
    }

    drone.start();
    shimmer.start();
    this.ambientOscillators.push({ drone, shimmer, droneGain, shimmerGain, filter });
    this.ambientStarted = true;
  }

  stopAmbient() {
    this.ambientOscillators.forEach(({ drone, shimmer }) => {
      try { drone.stop(); } catch (e) {}
      try { shimmer.stop(); } catch (e) {}
    });
    this.ambientOscillators = [];
    this.ambientStarted = false;
  }

  // Play a short interface sound. type: "click" or "hover".
  playUI(type = "click") {
    if (!this.enabled || !this.context) return;
    const { context } = this;
    if (context.state === "suspended") context.resume();
    const now = context.currentTime;

    if (type === "click") {
      const bufferSize = Math.max(1, Math.floor(context.sampleRate * 0.05));
      const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-(i / bufferSize) * 6);
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      source.connect(gain);
      gain.connect(this.uiGain);
      source.start(now);
      source.onended = () => {
        try { source.disconnect(); } catch (e) {}
      };
    } else if (type === "hover") {
      const osc = context.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(850, now);
      osc.frequency.exponentialRampToValueAtTime(1350, now + 0.06);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.uiGain);
      osc.start(now);
      osc.stop(now + 0.06);
      osc.onended = () => {
        try { osc.disconnect(); } catch (e) {}
      };
    }
  }

  // Tied to simulation play/pause: silence the ambient drone while paused.
  pause() {
    this.stopAmbient();
  }

  resume() {
    if (this.enabled && this.context) {
      this._startAmbient();
    }
  }

  dispose() {
    this.stopAmbient();
    if (this.masterGain) {
      try { this.masterGain.disconnect(); } catch (e) {}
    }
    if (this.uiGain) {
      try { this.uiGain.disconnect(); } catch (e) {}
    }
    if (this.context && this.context.close) {
      try { this.context.close(); } catch (e) {}
    }
    this.context = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.uiGain = null;
  }
}
