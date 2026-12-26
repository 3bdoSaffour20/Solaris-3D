// src/three/Planet.js
import * as THREE from "three";

/**
 * Planet class — creates a 3D planet with rotation, orbit, labels, and optional moons/rings.
 */
export class Planet {
  constructor({ data, textureLoader, scale = 1, orbitSpeedMultiplier = 1 }) {
    this.data = data;
    this.scale = scale;
    this.orbitSpeedMultiplier = orbitSpeedMultiplier;
    this.textureLoader = textureLoader || new THREE.TextureLoader();
    this.textures = [];

    // Orbital state
    this.angle = Math.random() * Math.PI * 2;
    this.orbitalSpeed = this._computeOrbitalSpeed();

    // Group holds the planet + its moons + ring
    this.group = new THREE.Group();

    // Planet mesh
    this.mesh = this._createPlanetMesh();
    this.group.add(this.mesh);

    // Position at current angle
    this._updatePosition();

    // Optional rings
    if (data.hasRings) {
      this.ring = this._createRing();
      this.group.add(this.ring);
    }

    // Optional moons
    this.moons = [];
    if (data.moonsData) {
      data.moonsData.forEach((moonData) => {
        const moon = this._createMoon(moonData);
        this.group.add(moon.group);
        this.moons.push(moon);
      });
    }
  }

  _computeOrbitalSpeed() {
    // Base angular speed scaled up so revolution is visibly satisfying
    const baseSpeed = 0.02;
    const distanceFactor = 1 / Math.sqrt(Math.max(this.data.distance, 1));
    return baseSpeed * distanceFactor * this.orbitSpeedMultiplier;
  }

  _createPlanetMesh() {
    const geometry = new THREE.SphereGeometry(this.data.size * this.scale, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: this.data.color,
      emissive: this.data.emissive,
      emissiveIntensity: this.data.emissiveIntensity,
      roughness: 0.7,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = { type: "planet", id: this.data.id, name: this.data.name };
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Apply surface texture via TextureLoader (falls back to a generated data texture)
    this._loadPlanetTexture(mesh);

    return mesh;
  }

  _loadPlanetTexture(mesh) {
    const file = this.data.textureFile || `${this.data.id}.jpg`;
    this.textureLoader.load(
      `textures/${file}`,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        this.textures.push(texture);
        mesh.material.map = texture;
        mesh.material.needsUpdate = true;
      },
      undefined,
      () => {
        // No image file: fall back to a generated surface data texture
        const texture = this._createPlanetDataTexture(this.data.color);
        this.textures.push(texture);
        mesh.material.map = texture;
        mesh.material.needsUpdate = true;
      }
    );
  }

  _createPlanetDataTexture(color) {
    const c = new THREE.Color(color);
    const size = 256;
    const data = new Uint8ClampedArray(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const idx = i * 4;
      const n = Math.random() * 0.4;
      data[idx] = Math.floor((0.85 * c.r + 0.15 * n) * 255);
      data[idx + 1] = Math.floor((0.85 * c.g + 0.15 * n) * 255);
      data[idx + 2] = Math.floor((0.85 * c.b + 0.15 * n) * 255);
      data[idx + 3] = 255;
    }
    const texture = new THREE.DataTexture(data, size, size);
    texture.needsUpdate = true;
    return texture;
  }

  _createRing() {
    const { ringInnerRadius, ringOuterRadius, ringColor } = this.data;
    const geometry = new THREE.RingGeometry(
      ringInnerRadius * this.scale,
      ringOuterRadius * this.scale,
      128
    );
    const material = new THREE.MeshBasicMaterial({
      color: ringColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = Math.PI / 2;
    return ring;
  }

  _createMoon(moonData) {
    const moonAngle = Math.random() * Math.PI * 2;
    const group = new THREE.Group();
    const geometry = new THREE.SphereGeometry(moonData.size * this.scale, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: moonData.color,
      roughness: 0.8,
      metalness: 0.1,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = {
      type: "moon",
      id: this.data.id + "-" + moonData.name,
      name: moonData.name,
      parentId: this.data.id,
    };
    group.add(mesh);

    return {
      group,
      mesh,
      angle: moonAngle,
      orbitalSpeed: 0.02 + Math.random() * 0.02,
      distance: moonData.distance * this.scale,
    };
  }

  _updatePosition() {
    const x = Math.sin(this.angle) * this.data.distance * this.scale;
    const z = Math.cos(this.angle) * this.data.distance * this.scale;
    this.group.position.set(x, 0, z);
  }

  update(deltaTime, isPaused) {
    if (isPaused) return;

    // Rotate planet on its axis
    const rotationSpeed = (0.05 / Math.max(this.data.rotationPeriod, 0.1)) * this.scale;
    this.mesh.rotation.y += rotationSpeed * deltaTime;

    // Orbit around Sun
    this.angle += this.orbitalSpeed * deltaTime;
    this._updatePosition();

    // Update ring rotation to match orbital plane (stays flat)
    if (this.ring) {
      this.ring.rotation.x = Math.PI / 2;
    }

    // Update moons
    this.moons.forEach((moon) => {
      moon.angle += moon.orbitalSpeed * deltaTime;
      const mx = Math.sin(moon.angle) * moon.distance;
      const mz = Math.cos(moon.angle) * moon.distance;
      moon.group.position.set(mx, 0, mz);
    });
  }

  setPaused(paused) {
    // No-op; update() checks isPaused directly
  }

  dispose() {
    this.textures.forEach((t) => t.dispose());
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.mesh.material.dispose();
    }
    if (this.ring) {
      this.ring.geometry.dispose();
      this.ring.material.dispose();
    }
    this.moons.forEach((moon) => {
      moon.mesh.geometry.dispose();
      moon.mesh.material.dispose();
    });
    this.group.clear();
  }
}
