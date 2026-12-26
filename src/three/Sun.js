// src/three/Sun.js
import * as THREE from "three";

/**
 * Sun class — a glowing emissive star with animated surface effect.
 */
export class Sun {
  constructor({ textureLoader, scale = 1 }) {
    this.scale = scale;
    this.group = new THREE.Group();
    this.textureLoader = textureLoader || new THREE.TextureLoader();
    this.textures = [];

    // Sun mesh
    const geometry = new THREE.SphereGeometry(28 * this.scale, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffcc00,
      emissive: 0xffaa00,
      emissiveIntensity: 4,
      roughness: 0.4,
      metalness: 0.1,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.userData = { type: "sun", id: "sun", name: "Sun" };
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    // Apply surface texture via TextureLoader (falls back to a generated data texture)
    this._loadSurfaceTexture();

    // Outer glow sprite
    const glowGeometry = new THREE.SphereGeometry(36 * this.scale, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffcc00,
      transparent: true,
      opacity: 0.35,
    });
    this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.group.add(this.glow);

    // Point light at the Sun — decay 0 keeps illumination steady across the
    // stylized system so every planet gets a visible day side.
    this.light = new THREE.PointLight(0xffcc00, 400, 0, 0);
    this.light.position.set(0, 0, 0);
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(2048, 2048);
    this.light.shadow.bias = -0.0001;
    this.light.shadow.normalBias = 0.02;
    this.group.add(this.light);

    this.time = 0;
  }

  _loadSurfaceTexture() {
    this.textureLoader.load(
      "textures/2k_sun.jpg",
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        this.textures.push(texture);
        this.mesh.material.map = texture;
        this.mesh.material.needsUpdate = true;
      },
      undefined,
      () => {
        // No image file: fall back to a generated solar-surface data texture
        const texture = this._createSunDataTexture();
        this.textures.push(texture);
        this.mesh.material.map = texture;
        this.mesh.material.needsUpdate = true;
      }
    );
  }

  _createSunDataTexture() {
    const size = 256;
    const data = new Uint8ClampedArray(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const nx = x / size;
        const ny = y / size;
        const noise = Math.sin(nx * 24) * Math.cos(ny * 24) * 0.5 + 0.5;
        const fire = Math.pow(Math.max(0, noise + 0.3 * Math.sin(nx * 60 - ny * 60)), 0.7);
        data[i] = 255;
        data[i + 1] = Math.floor(150 + fire * 105);
        data[i + 2] = Math.floor(fire * 80);
        data[i + 3] = 255;
      }
    }
    const texture = new THREE.DataTexture(data, size, size);
    texture.needsUpdate = true;
    return texture;
  }

  update(deltaTime, isPaused) {
    if (isPaused) return;

    this.time += deltaTime;
    // Pulsing glow effect
    const pulse = 0.3 + 0.1 * Math.sin(this.time * 2);
    this.glow.material.opacity = pulse;
    // Subtle surface shimmer
    const scale = 1 + 0.015 * Math.sin(this.time * 3);
    this.mesh.scale.set(scale, scale, scale);
    this.glow.scale.set(scale * (36 / 28), scale * (36 / 28), scale * (36 / 28));
  }

  dispose() {
    this.textures.forEach((t) => t.dispose());
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.glow.geometry.dispose();
    this.glow.material.dispose();
  }
}
