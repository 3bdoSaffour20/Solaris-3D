// src/components/SimulationControls.js
export class SimulationControls {
  constructor({ onPlayPause, onSpeedChange, onResetSpeed, onToggle, onResetCamera }) {
    this.onPlayPause = onPlayPause;
    this.onSpeedChange = onSpeedChange;
    this.onResetSpeed = onResetSpeed;
    this.onToggle = onToggle;
    this.onResetCamera = onResetCamera;

    this.isPlaying = true;

    this.playPauseBtn = document.getElementById("play-pause-btn");
    this.resetSpeedBtn = document.getElementById("reset-speed-btn");
    this.speedSlider = document.getElementById("sim-speed");
    this.speedValue = document.getElementById("speed-value");
    this.resetCameraBtn = document.getElementById("reset-camera-btn");

    this.toggleOrbits = document.getElementById("toggle-orbits");
    this.toggleLabels = document.getElementById("toggle-labels");
    this.toggleStars = document.getElementById("toggle-stars");
    this.toggleInfo = document.getElementById("toggle-info");

    this._bindEvents();
  }

  _bindEvents() {
    if (this.playPauseBtn) {
      this.playPauseBtn.addEventListener("click", () => {
        this.isPlaying = !this.isPlaying;
        this._updatePlayPauseUI();
        this.onPlayPause(this.isPlaying);
      });
    }
    if (this.resetSpeedBtn) {
      this.resetSpeedBtn.addEventListener("click", () => {
        if (this.speedSlider) {
          this.speedSlider.value = 1;
          this.speedValue.textContent = "1x";
        }
        this.onResetSpeed();
      });
    }
    if (this.speedSlider) {
      this.speedSlider.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value);
        this.speedValue.textContent = val + "x";
        this.onSpeedChange(val);
      });
    }
    if (this.resetCameraBtn) {
      this.resetCameraBtn.addEventListener("click", () => this.onResetCamera());
    }
    if (this.toggleOrbits) {
      this.toggleOrbits.addEventListener("change", (e) => this.onToggle("orbits", e.target.checked));
    }
    if (this.toggleLabels) {
      this.toggleLabels.addEventListener("change", (e) => this.onToggle("labels", e.target.checked));
    }
    if (this.toggleStars) {
      this.toggleStars.addEventListener("change", (e) => this.onToggle("stars", e.target.checked));
    }
    if (this.toggleInfo) {
      this.toggleInfo.addEventListener("change", (e) => this.onToggle("info", e.target.checked));
    }
  }

  _updatePlayPauseUI() {
    if (!this.playPauseBtn) return;
    if (this.isPlaying) {
      this.playPauseBtn.querySelector(".btn-icon").textContent = "⏸";
      this.playPauseBtn.querySelector(".btn-label").textContent = "Pause";
    } else {
      this.playPauseBtn.querySelector(".btn-icon").textContent = "▶";
      this.playPauseBtn.querySelector(".btn-label").textContent = "Play";
    }
  }

  setSpeed(value) {
    if (this.speedSlider) this.speedSlider.value = value;
    if (this.speedValue) this.speedValue.textContent = value + "x";
  }

  setPlaying(playing) {
    this.isPlaying = playing;
    this._updatePlayPauseUI();
  }

  dispose() {}
}
