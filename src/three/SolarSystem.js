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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.container.appendChild(this.renderer.domElement);

    window.addEventListener("resize", () => this._onResize());
  }

  _initLights() {
    // Ambient fill — keeps the far side of planets from going fully black.
    this.ambientLight = new THREE.AmbientLight(0x404040, 0.15);
    this.scene.add(this.ambientLight);

    // Key light — the Sun itself (defined in Sun.js, travels with the Sun group).
    // Ambient + hemisphere fill keep the scene from going fully black.
    this.fillLight = new THREE.HemisphereLight(0x00d4ff, 0x404040, 0.25);
    this.fillLight.position.set(0, 50, 0);
    this.scene.add(this.fillLight);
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
    this.labelSprites = {};

    PLANET_DATA.forEach((data) => {
      if (data.id === "sun") return;

      // Each label gets its own canvas texture so they show different names.
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      ctx.font = "bold 24px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#00d4ff";
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 6;
      ctx.fillText(data.name, canvas.width / 2, canvas.height / 2);
      ctx.shadowBlur = 0;

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(24, 6, 1);
      sprite.visible = this.showLabels;
      sprite.userData = { id: data.id };
      this.scene.add(sprite);
      this.labelSprites[data.id] = { sprite, texture };
    });
  }

  _updateLabels() {
    PLANET_DATA.forEach((data) => {
      if (data.id === "sun") return;
      const entry = this.labelSprites[data.id];
      const planet = this.planets[data.id];
      if (!entry || !planet) return;

      const pos = planet.group.position.clone();
      pos.y += data.size + 4;
      entry.sprite.position.copy(pos);
      entry.sprite.visible = this.showLabels;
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
    Object.values(this.labelSprites).forEach((entry) => {
      entry.sprite.material.dispose();
      entry.texture.dispose();
    });
    this.renderer.dispose();
    window.removeEventListener("resize", () => this._onResize());
  }
}
