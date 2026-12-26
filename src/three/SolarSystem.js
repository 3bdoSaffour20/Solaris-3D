// src/three/SolarSystem.js
import * as THREE from "three";
import { Sun } from "./Sun.js";
import { Planet } from "./Planet.js";
import { StarField } from "./StarField.js";
import { AsteroidBelt } from "./AsteroidBelt.js";
import { PLANET_DATA } from "../data/planets.js";

/**
 * SolarSystem — orchestrates the Three.js scene, sun, planets, orbits, labels, and animation loop.
 */
export class SolarSystem {
  constructor(container) {
    this.container = container;
    this.isPaused = false;
    this.speed = 1;
    this.showOrbits = true;
    this.showLabels = true;
    this.showStars = true;

    this._initScene();
    this._initLights();
    this._initBodies();
    this._initOrbitLines();
    this._initLabels();

    this.lastTime = performance.now();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x02040a, 0.0007);

    this.camera = new THREE.PerspectiveCamera(45, this.container.clientWidth / this.container.clientHeight, 0.1, 2000);
    this.camera.position.set(0, 100, 300);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    window.addEventListener("resize", () => this._onResize());
  }

  _initLights() {
    this.ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    this.scene.add(this.ambientLight);
  }

  _initBodies() {
    this.sun = new Sun({ scale: 1 });
    this.scene.add(this.sun.group);

    this.planets = {};
    this.planetGroups = [];
    PLANET_DATA.forEach((data) => {
      if (data.id === "sun") return;
      const planet = new Planet({ data, scale: 1 });
      this.scene.add(planet.group);
      this.planets[data.id] = planet;
      this.planetGroups.push(planet);
    });

    this.starField = new StarField();
    this.scene.add(this.starField.group);

    this.asteroidBelt = new AsteroidBelt({ scale: 1 });
    this.scene.add(this.asteroidBelt.group);
  }

  _initOrbitLines() {
    this.orbitLines = [];
    PLANET_DATA.forEach((data) => {
      if (data.id === "sun" || data.distance === 0) return;
      const geometry = new THREE.RingGeometry(data.distance - 0.5, data.distance + 0.5, 128);
      const material = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.15,
      });
      const ring = new THREE.Mesh(geometry, material);
      ring.rotation.x = Math.PI / 2;
      this.scene.add(ring);
      this.orbitLines.push(ring);
    });
  }

  _initLabels() {
    this.labelCanvas = document.createElement("canvas");
    this.labelCanvas.width = 512;
    this.labelCanvas.height = 128;
    this.labelCtx = this.labelCanvas.getContext("2d");
    this.labelTexture = new THREE.CanvasTexture(this.labelCanvas);
    this.labelSprites = {};

    PLANET_DATA.forEach((data) => {
      if (data.id === "sun") return;
      const spriteMaterial = new THREE.SpriteMaterial({ map: this.labelTexture, transparent: true });
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(24, 6, 1);
      sprite.visible = this.showLabels;
      sprite.userData = { id: data.id };
      this.scene.add(sprite);
      this.labelSprites[data.id] = sprite;
    });
  }

  _drawLabels() {
    const ctx = this.labelCtx;
    ctx.clearRect(0, 0, this.labelCanvas.width, this.labelCanvas.height);
    // We draw per-label when updating visibility; here just keep texture fresh
    this.labelTexture.needsUpdate = true;
  }

  _updateLabels() {
    PLANET_DATA.forEach((data) => {
      if (data.id === "sun") return;
      const sprite = this.labelSprites[data.id];
      const planet = this.planets[data.id];
      if (!sprite || !planet) return;

      // Draw text onto canvas per planet
      const ctx = this.labelCtx;
      ctx.clearRect(0, 0, this.labelCanvas.width, this.labelCanvas.height);
      ctx.font = "bold 24px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#00d4ff";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 6;
      ctx.fillText(data.name, this.labelCanvas.width / 2, this.labelCanvas.height / 2);
      ctx.shadowBlur = 0;
      this.labelTexture.needsUpdate = true;

      const pos = planet.group.position.clone();
      pos.y += data.size + 4;
      sprite.position.copy(pos);
      sprite.visible = this.showLabels;
    });
  }

  _onResize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setPaused(paused) {
    this.isPaused = paused;
  }

  setSpeed(speed) {
    this.speed = speed;
  }

  setOrbitsVisible(visible) {
    this.showOrbits = visible;
    this.orbitLines.forEach((line) => (line.visible = visible));
  }

  setLabelsVisible(visible) {
    this.showLabels = visible;
    Object.values(this.labelSprites).forEach((s) => (s.visible = visible));
  }

  setStarsVisible(visible) {
    this.showStars = visible;
    this.starField.setVisible(visible);
  }

  getPlanet(id) {
    return this.planets[id];
  }

  getPlanetGroup(id) {
    return this.planets[id]?.group;
  }

  focusPlanet(id) {
    const planet = this.planets[id];
    if (!planet) return;
    return planet;
  }

  update(deltaTime) {
    const scaledDelta = deltaTime * this.speed;
    this.sun.update(scaledDelta, this.isPaused);
    this.planetGroups.forEach((p) => p.update(scaledDelta, this.isPaused));
    this.asteroidBelt.update(scaledDelta, this.isPaused);
    this.starField.update(scaledDelta, this.isPaused);
    this._updateLabels();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.sun.dispose();
    Object.values(this.planets).forEach((p) => p.dispose());
    this.asteroidBelt.dispose();
    this.starField.dispose();
    this.orbitLines.forEach((l) => {
      l.geometry.dispose();
      l.material.dispose();
    });
    Object.values(this.labelSprites).forEach((s) => {
      s.material.dispose();
    });
    this.labelTexture.dispose();
    this.renderer.dispose();
    window.removeEventListener("resize", () => this._onResize());
  }
}
