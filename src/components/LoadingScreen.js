// src/components/LoadingScreen.js
export class LoadingScreen {
  constructor() {
    this.element = document.getElementById("loading-screen");
    this.progressBar = document.getElementById("loading-progress-bar");
    this.loadingText = document.getElementById("loading-text");
  }

  setProgress(percent, text) {
    if (this.progressBar) this.progressBar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    if (this.loadingText && text) this.loadingText.textContent = text;
  }

  hide() {
    if (!this.element) return;
    this.element.style.opacity = "0";
    setTimeout(() => {
      this.element.classList.add("hidden");
    }, 600);
  }
}
