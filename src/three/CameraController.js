// src/three/CameraController.js
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/**
 * CameraController — manages the Three.js camera and OrbitControls.
 */
export class CameraController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 1.0;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 1500;

    this.targetPlanet = null;
    this.isAnimatingToPlanet = false;
  }

  setPaused(paused) {
    this.controls.autoRotate = paused ? false : false;
  }

  focusPlanet(planetGroup, planetData, duration = 1.5) {
    this.isAnimatingToPlanet = true;
    this.targetPlanet = { group: planetGroup, data: planetData };

    const targetPosition = planetGroup.position.clone();
    targetPosition.y = Math.max(planetData.distance * 0.4, 60);
    targetPosition.z = Math.max(planetData.distance * 0.6, 80);

    this._animateTarget = targetPosition;
    this._animateDuration = duration;
    this._animateStart = this.camera.position.clone();
    this._animateStartTarget = this.controls.target.clone();
    this._animateEndTarget = planetGroup.position.clone();
    this._animateElapsed = 0;
  }

  resetCamera(duration = 1.5) {
    this.isAnimatingToPlanet = true;
    this.targetPlanet = null;
    const startPos = this.camera.position.clone();
    const endPos = new THREE.Vector3(0, 100, 300);
    const startTarget = this.controls.target.clone();
    const endTarget = new THREE.Vector3(0, 0, 0);
    this._animateTarget = endPos;
    this._animateStart = startPos;
    this._animateStartTarget = startTarget;
    this._animateEndTarget = endTarget;
    this._animateDuration = duration;
    this._animateElapsed = 0;
  }

  update(deltaTime) {
    this.controls.update();

    if (this.isAnimatingToPlanet && this._animateElapsed !== undefined) {
      this._animateElapsed += deltaTime;
      const t = Math.min(this._animateElapsed / this._animateDuration, 1);
      const eased = 1 - (1 - t) * (1 - t);

      this.camera.position.lerpVectors(this._animateStart, this._animateTarget, eased);
      this.controls.target.lerpVectors(this._animateStartTarget, this._animateEndTarget, eased);

      if (t >= 1) {
        this.isAnimatingToPlanet = false;
        this._animateElapsed = undefined;
      }
    }
  }

  dispose() {
    this.controls.dispose();
  }
}
