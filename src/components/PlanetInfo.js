// src/components/PlanetInfo.js
import { PLANET_DATA, PLANET_ICONS, EDUCATIONAL_CONTENT } from "../data/planets.js";

export class PlanetInfo {
  constructor() {
    this.element = document.getElementById("planet-info");
    this.closeBtn = document.getElementById("info-close");
    this.selectedId = null;
    this.comparisonId = null;
    this.educationMode = false;
    this.comparisonMode = false;

    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", () => this.clear());
    }
  }

  setEducationMode(enabled) {
    this.educationMode = enabled;
    if (this.selectedId) {
      this.show(this.selectedId);
    }
  }

  setComparisonMode(enabled) {
    this.comparisonMode = enabled;
    if (!enabled) {
      this.comparisonId = null;
    }
    if (this.selectedId) {
      this.show(this.selectedId);
    } else {
      this.clear();
    }
  }

  setComparison(id) {
    this.comparisonId = id;
    this.comparisonMode = true;
    if (this.selectedId) {
      this.show(this.selectedId);
    }
  }

  clearComparison() {
    this.comparisonId = null;
    this.comparisonMode = false;
    if (this.selectedId) {
      this.show(this.selectedId);
    } else {
      this.clear();
    }
  }

  show(id) {
    const data = PLANET_DATA.find((d) => d.id === id);
    if (!data) {
      this.clear();
      return;
    }
    this.selectedId = id;
    this.element.classList.remove("empty-state");

    if (this.comparisonMode && this.comparisonId && this.comparisonId !== id) {
      const other = PLANET_DATA.find((d) => d.id === this.comparisonId);
      this.element.innerHTML = this._buildComparisonHtml(data, other);
      this._bindComparisonClose();
    } else {
      this.element.innerHTML = this._buildHtml(data);
    }
  }

  _bindComparisonClose() {
    const closeBtn = this.element.querySelector(".compare-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.clearComparison());
    }
  }

  clear() {
    this.selectedId = null;
    this.comparisonId = null;
    this.comparisonMode = false;
    this.element.classList.add("empty-state");
    this.element.innerHTML = `
      <div class="empty-icon">🪐</div>
      <h3>Select a Planet</h3>
      <p>
        Click on any planet in the 3D view or use the navigation panel to
        view detailed astronomical information.
      </p>
    `;
  }

  _hex(color) {
    return color.toString(16).padStart(6, "0");
  }

  _buildHtml(d) {
    return `
      <div class="info-header">
        <div class="info-icon" style="background: rgba(${this._rgb(d.color)}, 0.1); border-color: rgba(${this._rgb(d.color)}, 0.4);">
          ${PLANET_ICONS[d.id] || "🪐"}
        </div>
        <div class="info-title">
          <h3>${d.name}</h3>
          <div class="info-classification">${d.classification}</div>
        </div>
      </div>
      <div class="info-description">${d.description}</div>
      <div class="info-stats">
        <div class="stat-item">
          <span class="stat-label">Distance from Sun</span>
          <span class="stat-value">${d.distance} units</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Diameter</span>
          <span class="stat-value">${d.size} units</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Orbital Period</span>
          <span class="stat-value">${d.orbitalPeriod ? d.orbitalPeriod + " days" : "N/A"}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Rotation Period</span>
          <span class="stat-value">${d.rotationPeriod} days</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Moons</span>
          <span class="stat-value">${d.moons}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Avg. Temperature</span>
          <span class="stat-value">${d.temperature}</span>
        </div>
      </div>
      <div class="facts-section">
        <h4>Interesting Facts</h4>
        <ul class="facts-list">
          ${d.facts.map((f) => `<li>${f}</li>`).join("")}
        </ul>
      </div>
      ${this.educationMode ? this._buildEducationHtml(d) : ""}
    `;
  }

  _buildEducationHtml(d) {
    const edu = EDUCATIONAL_CONTENT[d.id] || EDUCATIONAL_CONTENT.overview;
    return `
      <div class="education-section">
        <h4>📚 ${edu.title}</h4>
        <ul class="education-list">
          ${edu.facts.map((f) => `<li>${f}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  _buildComparisonHtml(d1, d2) {
    const distDiff = Math.abs(d1.distance - d2.distance);
    const sizeDiff = Math.abs(d1.size - d2.size);
    const moonDiff = Math.abs(d1.moons - d2.moons);
    const temp1 = this._parseTemp(d1.temperature);
    const temp2 = this._parseTemp(d2.temperature);
    const tempDiff = temp1 !== null && temp2 !== null ? Math.abs(temp1 - temp2) : null;

    return `
      <div class="comparison-header">
        <div class="compare-close" title="Exit comparison">✕ Compare</div>
        <div class="compare-vs">vs</div>
      </div>
      <div class="comparison-columns">
        <div class="compare-column" style="border-color: rgba(${this._rgb(d1.color)}, 0.4);">
          <div class="info-icon" style="background: rgba(${this._rgb(d1.color)}, 0.1); border-color: rgba(${this._rgb(d1.color)}, 0.4);">
            ${PLANET_ICONS[d1.id] || "🪐"}
          </div>
          <h3>${d1.name}</h3>
          <div class="info-classification">${d1.classification}</div>
        </div>
        <div class="compare-column" style="border-color: rgba(${this._rgb(d2.color)}, 0.4);">
          <div class="info-icon" style="background: rgba(${this._rgb(d2.color)}, 0.1); border-color: rgba(${this._rgb(d2.color)}, 0.4);">
            ${PLANET_ICONS[d2.id] || "🪐"}
          </div>
          <h3>${d2.name}</h3>
          <div class="info-classification">${d2.classification}</div>
        </div>
      </div>
      <div class="comparison-stats">
        ${this._buildComparisonStatRow("Distance from Sun", d1.distance + " units", d2.distance + " units", distDiff + " units")}
        ${this._buildComparisonStatRow("Diameter", d1.size + " units", d2.size + " units", sizeDiff + " units")}
        ${this._buildComparisonStatRow("Orbital Period", d1.orbitalPeriod ? d1.orbitalPeriod + " days" : "N/A", d2.orbitalPeriod ? d2.orbitalPeriod + " days" : "N/A", "")}
        ${this._buildComparisonStatRow("Rotation Period", d1.rotationPeriod + " days", d2.rotationPeriod + " days", "")}
        ${this._buildComparisonStatRow("Moons", d1.moons, d2.moons, moonDiff)}
        ${this._buildComparisonStatRow("Avg. Temperature", d1.temperature, d2.temperature, tempDiff !== null ? tempDiff + " °C" : "")}
      </div>
      <div class="distance-comparison">
        <h4>Distance Comparison</h4>
        <div class="distance-bars">
          <div class="distance-bar">
            <div class="distance-bar-label">${d1.name}</div>
            <div class="distance-bar-track">
              <div class="distance-bar-fill" style="width: ${(d1.distance / Math.max(d1.distance, d2.distance)) * 100}%; background: rgba(${this._rgb(d1.color)}, 0.8);"></div>
            </div>
            <div class="distance-bar-value">${d1.distance} units</div>
          </div>
          <div class="distance-bar">
            <div class="distance-bar-label">${d2.name}</div>
            <div class="distance-bar-track">
              <div class="distance-bar-fill" style="width: ${(d2.distance / Math.max(d1.distance, d2.distance)) * 100}%; background: rgba(${this._rgb(d2.color)}, 0.8);"></div>
            </div>
            <div class="distance-bar-value">${d2.distance} units</div>
          </div>
        </div>
        <div class="distance-gap">
          <span class="distance-gap-label">Separation:</span>
          <span class="distance-gap-value">${distDiff} units</span>
        </div>
      </div>
    `;
  }

  _buildComparisonStatRow(label, v1, v2, diff) {
    return `
      <div class="compare-stat-row">
        <span class="compare-stat-label">${label}</span>
        <span class="compare-stat-value">${v1}</span>
        <span class="compare-stat-value">${v2}</span>
        ${diff ? `<span class="compare-stat-diff">${diff}</span>` : ""}
      </div>
    `;
  }

  _parseTemp(tempStr) {
    const match = tempStr.match(/-?\d+/);
    return match ? parseInt(match[0], 10) : null;
  }

  _rgb(color) {
    const r = (color >> 16) & 255;
    const g = (color >> 8) & 255;
    const b = color & 255;
    return `${r}, ${g}, ${b}`;
  }

  dispose() {}
}
