// src/main.js
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SolarSystem } from "./three/SolarSystem.js";
import { CameraController } from "./three/CameraController.js";
import { LoadingScreen } from "./components/LoadingScreen.js";
import { PlanetNavigation } from "./components/PlanetNavigation.js";
import { AudioManager } from "./audio/AudioManager.js";
import { PlanetInfo } from "./components/PlanetInfo.js";
import { SimulationControls } from "./components/SimulationControls.js";
import { PLANET_DATA, PLANET_ORDER } from "./data/planets.js";

/**
 * Solaris 3D — main application entry point.
 */
class App {
  constructor() {
    this.container = document.getElementById("canvas-container");
    this.loadingScreen = new LoadingScreen();
    this.solarSystem = null;
    this.cameraController = null;
    this.planetNavigation = null;
    this.planetInfo = null;
    this.simulationControls = null;
    this.audioManager = null;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.selectedId = null;
    this.comparisonId = null;
    this.comparisonMode = false;

    this.isPlaying = true;
    this.timer = new THREE.Timer();
    this.timer.connect(document);

    this._checkWebGL();
    this._init();
  }

  _checkWebGL() {
    if (!this._webGLAvailable()) {
      document.getElementById("webgl-fallback").classList.remove("hidden");
      document.getElementById("loading-screen").classList.add("hidden");
      return false;
    }
    return true;
  }

  _webGLAvailable() {
    try {
      const canvas = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
    } catch (e) {
      return false;
    }
  }

  async _init() {
    // Simulate loading progress
    this.loadingScreen.setProgress(10, "Initializing renderer...");
    await this._tick(50);

    this.solarSystem = new SolarSystem(this.container);

    this.loadingScreen.setProgress(30, "Building celestial bodies...");
    await this._tick(50);

    // Set up camera controller
    this.cameraController = new CameraController(this.solarSystem.camera, this.solarSystem.renderer.domElement);

    this.loadingScreen.setProgress(50, "Setting up camera controls...");
    await this._tick(50);

    // UI components
    this.planetNavigation = new PlanetNavigation({
      onSelect: (id) => this.selectPlanet(id),
      onSearch: (q) => this.planetNavigation.setFilter(q),
      onPrev: () => this.planetNavigation.prev(),
      onNext: () => this.planetNavigation.next(),
    });

    this.loadingScreen.setProgress(70, "Building interface...");
    await this._tick(50);

    this.planetInfo = new PlanetInfo();
    this.simulationControls = new SimulationControls({
      onPlayPause: (playing) => this.setPlaying(playing),
      onSpeedChange: (v) => this.solarSystem.setSpeed(v),
      onResetSpeed: () => this.solarSystem.setSpeed(1),
      onToggle: (key, checked) => this._handleToggle(key, checked),
      onResetCamera: () => this.resetCamera(),
    });

    this.audioManager = new AudioManager();

    this.loadingScreen.setProgress(90, "Finalizing...");
    await this._tick(50);

    // Raycasting / interaction
    this._bindCanvasInteraction();

    // UI buttons
    this._bindGlobalButtons();

    this.loadingScreen.setProgress(100, "Ready");
    await this._tick(100);
    this.loadingScreen.hide();

    // Start animation loop
    this.timer.update(); // prime the timer so the first delta is sane
    this.solarSystem.renderer.setAnimationLoop(() => this._animate());
  }

  _tick(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  _bindCanvasInteraction() {
    const dom = this.solarSystem.renderer.domElement;
    dom.addEventListener("pointerdown", (e) => this._onPointerDown(e));
    dom.addEventListener("click", (e) => this._onClick(e));
  }

  _onPointerDown(e) {
    const rect = dom.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _onClick(e) {
    const rect = dom.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.solarSystem.camera);

    const objects = [];
    PLANET_DATA.forEach((d) => {
      if (d.id === "sun") {
        objects.push(this.solarSystem.sun.mesh);
      } else {
        const p = this.solarSystem.planets[d.id];
        if (p) objects.push(p.mesh);
        p.moons.forEach((m) => objects.push(m.mesh));
      }
    });

    const intersects = this.raycaster.intersectObjects(objects, true);
    if (intersects.length > 0) {
      let hit = null;
      for (let i = 0; i < intersects.length; i++) {
        const obj = intersects[i].object;
        const id = obj.userData?.id;
        if (id) {
          hit = id;
          break;
        }
      }
      if (hit) {
        // If a moon was hit, resolve to its parent planet for selection.
        const hitObj = intersects[0].object;
        let hitId = hitObj.userData?.id;
        if (hitId && hitId.includes("-")) {
          hitId = hitId.split("-")[0];
        }
        this.selectPlanet(hitId);
      }
    }
  }

  selectPlanet(id) {
    if (this.comparisonMode && this.selectedId && this.selectedId !== id) {
      // Entering comparison: first planet selected, now set second
      this.comparisonId = id;
      this.planetInfo.setComparison(id);
      this.planetNavigation.select(id);
      return;
    }

    if (this.comparisonMode && id === this.selectedId) {
      // Re-selecting the first planet: exit comparison mode
      this._exitComparison();
      return;
    }

    this.selectedId = id;
    this.comparisonId = null;
    this.comparisonMode = false;
    this.planetNavigation.select(id);
    this.planetInfo.show(id);

    const planet = this.solarSystem.getPlanet(id);
    if (planet) {
      this.cameraController.focusPlanet(planet.group, PLANET_DATA.find((d) => d.id === id));
    }
  }

  _exitComparison() {
    this.comparisonId = null;
    this.comparisonMode = false;
    this.planetInfo.clearComparison();
    this.planetNavigation.select(this.selectedId);
  }

  setComparisonMode(enabled) {
    this.comparisonMode = enabled;
    this.planetInfo.setComparisonMode(enabled);
    if (!enabled) {
      this.comparisonId = null;
    }
  }

  _handleToggle(key, checked) {
    switch (key) {
      case "orbits":
        this.solarSystem.setOrbitsVisible(checked);
        break;
      case "labels":
        this.solarSystem.setLabelsVisible(checked);
        break;
      case "stars":
        this.solarSystem.setStarsVisible(checked);
        break;
      case "info":
        const panel = document.getElementById("right-panel");
        if (panel) panel.style.display = checked ? "" : "none";
        break;
    }
  }

  setPlaying(playing) {
    this.isPlaying = playing;
    this.solarSystem.setPaused(!playing);
    this.simulationControls.setPlaying(playing);
    if (playing) {
      this.audioManager.resume();
    } else {
      this.audioManager.pause();
    }
  }

  resetCamera() {
    this.cameraController.resetCamera();
  }

  _bindGlobalButtons() {
    const soundBtn = document.getElementById("sound-toggle");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => this._toggleSound());
      soundBtn.addEventListener("mouseenter", () => this.audioManager.playUI("hover"));
    }

    const fsBtn = document.getElementById("fullscreen-toggle");
    if (fsBtn) {
      fsBtn.addEventListener("click", () => this._toggleFullscreen());
      fsBtn.addEventListener("mouseenter", () => this.audioManager.playUI("hover"));
    }

    const tourBtn = document.getElementById("tour-toggle");
    if (tourBtn) {
      tourBtn.addEventListener("click", () => this._startTour());
      tourBtn.addEventListener("mouseenter", () => this.audioManager.playUI("hover"));
    }

    const cinematicBtn = document.getElementById("cinematic-toggle");
    if (cinematicBtn) {
      cinematicBtn.addEventListener("click", () => this._toggleCinematic());
      cinematicBtn.addEventListener("mouseenter", () => this.audioManager.playUI("hover"));
    }

    const compareBtn = document.getElementById("compare-toggle");
    if (compareBtn) {
      compareBtn.addEventListener("click", () => this._toggleCompare());
    }

    const reloadBtn = document.getElementById("reload-btn");
    if (reloadBtn) {
      reloadBtn.addEventListener("click", () => location.reload());
    }

    const eduToggle = document.getElementById("toggle-education");
    if (eduToggle) {
      eduToggle.addEventListener("change", (e) => {
        this.planetInfo.setEducationMode(e.target.checked);
      });
    }

    // Hover sounds on all interactive nav buttons.
    document.querySelectorAll(".nav-btn, .icon-btn, .btn").forEach((el) => {
      el.addEventListener("mouseenter", () => this.audioManager.playUI("hover"));
    });
  }

  _toggleSound() {
    const btn = document.getElementById("sound-toggle");
    const icon = btn.querySelector(".icon");
    const on = this.audioManager.toggle();
    icon.textContent = on ? "🔊" : "🔇";
    this.audioManager.playUI("click");
  }

  _toggleFullscreen() {
    const elem = document.documentElement;
    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch((err) => console.log("Fullscreen error", err));
    } else {
      document.exitFullscreen();
    }
  }

  _startTour() {
    let index = 0;
    const visitNext = () => {
      if (index >= PLANET_ORDER.length) {
        this.resetCamera();
        this.selectedId = null;
        this.planetInfo.clear();
        this.planetNavigation.select(null);
        return;
      }
      const id = PLANET_ORDER[index];
      this.selectPlanet(id);
      index++;
      setTimeout(visitNext, 4000);
    };
    visitNext();
  }

  _toggleCinematic() {
    this.cameraController.controls.autoRotate = !this.cameraController.controls.autoRotate;
  }

  _toggleCompare() {
    if (!this.comparisonMode) {
      // Enter comparison mode: clear current selection, wait for first planet pick
      this.comparisonMode = true;
      this.comparisonId = null;
      this.selectedId = null;
      this.planetInfo.clear();
      this.planetNavigation.select(null);
    } else {
      this._exitComparison();
    }
  }

  _animate() {
    this.timer.update();
    const deltaTime = Math.min(this.timer.getDelta(), 0.1);

    if (this.solarSystem) {
      this.solarSystem.update(deltaTime);
    }
    if (this.cameraController) {
      this.cameraController.update(deltaTime);
    }
    if (this.solarSystem) {
      this.solarSystem.render();
    }
  }

  dispose() {
    if (this.solarSystem) this.solarSystem.dispose();
    if (this.cameraController) this.cameraController.dispose();
    if (this.planetNavigation) this.planetNavigation.dispose();
    if (this.planetInfo) this.planetInfo.dispose();
    if (this.simulationControls) this.simulationControls.dispose();
    if (this.audioManager) this.audioManager.dispose();
  }
}

// Start app
const app = new App();
