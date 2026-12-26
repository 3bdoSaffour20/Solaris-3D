// src/components/PlanetNavigation.js
import { PLANET_DATA, PLANET_ORDER, PLANET_ICONS } from "../data/planets.js";

export class PlanetNavigation {
  constructor({ onSelect, onSearch, onPrev, onNext }) {
    this.onSelect = onSelect;
    this.onSearch = onSearch;
    this.onPrev = onPrev;
    this.onNext = onNext;
    this.element = document.getElementById("planet-list");
    this.searchInput = document.getElementById("planet-search");
    this.searchClear = document.getElementById("search-clear");
    this.prevBtn = document.getElementById("prev-planet");
    this.nextBtn = document.getElementById("next-planet");

    this.currentIndex = 0;
    this.selectedId = null;
    this.filteredData = [...PLANET_DATA];

    this._render();
    this._bindEvents();
  }

  _render() {
    if (!this.element) return;
    this.element.innerHTML = "";

    this.filteredData.forEach((data, idx) => {
      const item = document.createElement("div");
      item.className = `planet-item${this.selectedId === data.id ? " selected" : ""}`;
      item.dataset.id = data.id;
      item.innerHTML = `
        <div class="planet-dot" style="background-color: #${data.color.toString(16).padStart(6, '0')};"></div>
        <div class="planet-order">${data.order}</div>
        <div class="planet-name">${PLANET_ICONS[data.id] || ""} ${data.name}</div>
      `;
      item.addEventListener("click", () => this.onSelect(data.id));
      this.element.appendChild(item);
    });
  }

  select(id) {
    this.selectedId = id;
    this.currentIndex = PLANET_ORDER.indexOf(id);
    if (this.currentIndex === -1) this.currentIndex = 0;
    this._render();
  }

  setFilter(query) {
    const q = query.toLowerCase().trim();
    if (!q) {
      this.filteredData = [...PLANET_DATA];
    } else {
      this.filteredData = PLANET_DATA.filter(
        (d) => d.name.toLowerCase().includes(q) || d.classification.toLowerCase().includes(q)
      );
    }
    this._render();
  }

  clearSearch() {
    if (this.searchInput) this.searchInput.value = "";
    this.setFilter("");
  }

  prev() {
    this.currentIndex = (this.currentIndex - 1 + PLANET_ORDER.length) % PLANET_ORDER.length;
    this.onSelect(PLANET_ORDER[this.currentIndex]);
  }

  next() {
    this.currentIndex = (this.currentIndex + 1) % PLANET_ORDER.length;
    this.onSelect(PLANET_ORDER[this.currentIndex]);
  }

  _bindEvents() {
    if (this.searchInput) {
      this.searchInput.addEventListener("input", (e) => this.setFilter(e.target.value));
    }
    if (this.searchClear) {
      this.searchClear.addEventListener("click", () => this.clearSearch());
    }
    if (this.prevBtn) {
      this.prevBtn.addEventListener("click", () => this.prev());
    }
    if (this.nextBtn) {
      this.nextBtn.addEventListener("click", () => this.next());
    }
  }

  dispose() {}
}
