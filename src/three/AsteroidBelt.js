// src/three/AsteroidBelt.js
import * as THREE from "three";

/**
 * AsteroidBelt — a ring of asteroids between Mars and Jupiter.
 */
export class AsteroidBelt {
  constructor({ innerRadius = 175, outerRadius = 205, asteroidCount = 600, scale = 1 } = {}) {
    this.group = new THREE.Group();

    const geometry = new THREE.IcosahedronGeometry(0.5, 1);
    const material = new THREE.MeshStandardMaterial({
      color: 0x8b8b8b,
      roughness: 0.9,
      metalness: 0.1,
    });

    const asteroids = [];
    for (let i = 0; i < asteroidCount; i++) {
      const asteroid = new THREE.Mesh(geometry, material);
      const angle = Math.random() * Math.PI * 2;
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      const x = Math.sin(angle) * radius * scale;
      const z = Math.cos(angle) * radius * scale;
      const y = (Math.random() - 0.5) * 8 * scale;
      asteroid.position.set(x, y, z);
      asteroid.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const scaleVal = 0.3 + Math.random() * 1.2;
      asteroid.scale.set(scaleVal * scale, scaleVal * scale, scaleVal * scale);
      asteroid.userData = { type: "asteroid" };
      this.group.add(asteroid);
      asteroids.push({ mesh: asteroid, angle, orbitalSpeed: 0.0002 + Math.random() * 0.0003, radius });
    }
    this.asteroids = asteroids;

    this.time = 0;
  }

  update(deltaTime, isPaused) {
    if (isPaused) return;
    this.time += deltaTime;
    this.asteroids.forEach((a) => {
      a.angle += a.orbitalSpeed * deltaTime;
      const x = Math.sin(a.angle) * a.radius;
      const z = Math.cos(a.angle) * a.radius;
      a.mesh.position.set(x, a.mesh.position.y, z);
      a.mesh.rotation.y += 0.001 * deltaTime;
    });
  }

  dispose() {
    this.asteroids.forEach((a) => {
      a.mesh.geometry.dispose();
      a.mesh.material.dispose();
    });
    this.group.clear();
  }
}
