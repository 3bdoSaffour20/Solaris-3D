// src/three/StarField.js
import * as THREE from "three";

/**
 * StarField — generates distant stars and optional nebula particles.
 */
export class StarField {
  constructor({ starCount = 3000, nebulaParticleCount = 2500 } = {}) {
    this.group = new THREE.Group();

    // Stars
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 2000;
      starPositions[i + 1] = (Math.random() - 0.5) * 2000;
      starPositions[i + 2] = (Math.random() - 0.5) * 2000;
    }
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.7,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });
    this.stars = new THREE.Points(starGeometry, starMaterial);
    this.group.add(this.stars);

    // Nebula particles (colored, slower twinkle)
    const nebulaColors = [0x8b5cf6, 0x00d4ff, 0xff00ff, 0x00ffff];
    const nebulaGeometry = new THREE.BufferGeometry();
    const nebulaPositions = new Float32Array(nebulaParticleCount * 3);
    const nebulaColorsArray = new Float32Array(nebulaParticleCount * 3);
    for (let i = 0; i < nebulaParticleCount * 3; i += 3) {
      nebulaPositions[i] = (Math.random() - 0.5) * 1500;
      nebulaPositions[i + 1] = (Math.random() - 0.5) * 1500;
      nebulaPositions[i + 2] = (Math.random() - 0.5) * 1500;
      const color = new THREE.Color(nebulaColors[Math.floor(Math.random() * nebulaColors.length)]);
      nebulaColorsArray[i] = color.r;
      nebulaColorsArray[i + 1] = color.g;
      nebulaColorsArray[i + 2] = color.b;
    }
    nebulaGeometry.setAttribute("position", new THREE.BufferAttribute(nebulaPositions, 3));
    nebulaGeometry.setAttribute("color", new THREE.BufferAttribute(nebulaColorsArray, 3));
    const nebulaMaterial = new THREE.PointsMaterial({
      size: 1.5,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
      vertexColors: true,
    });
    this.nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
    this.group.add(this.nebula);

    this.time = 0;
  }

  update(deltaTime, isPaused) {
    if (isPaused) return;
    this.time += deltaTime;
    // Slow rotation of nebula for subtle movement
    this.nebula.rotation.y += 0.0005 * deltaTime;
    this.nebula.rotation.z += 0.0003 * deltaTime;
    // Twinkle stars slightly
    const twinkle = 0.7 + 0.3 * Math.sin(this.time * 1.5);
    this.stars.material.opacity = twinkle;
  }

  setVisible(visible) {
    this.stars.visible = visible;
    this.nebula.visible = visible;
  }

  dispose() {
    this.stars.geometry.dispose();
    this.stars.material.dispose();
    this.nebula.geometry.dispose();
    this.nebula.material.dispose();
    this.group.clear();
  }
}
