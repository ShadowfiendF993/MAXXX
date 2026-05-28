import { FilterSort } from './FilterSort.js';

export class MobileFilter {
  constructor(onFilterSortChange, menuElement, closeBtn, overlay) {
    this.filterSort = null;
    this.onFilterSortChange = onFilterSortChange;
    this.menuElement = menuElement;
    this.closeBtn = closeBtn;
    this.overlay = overlay;
    this.isOpen = false;
    this.searchTerm = '';
    this.sortOrder = 'newest';
  }

  render(container) {
    container.innerHTML = '';
    
    const filterContainer = document.createElement('div');
    filterContainer.className = 'mobile-filter-container';
    filterContainer.innerHTML = `
      <div class="search-box">
        <input type="text" id="mobileSearchInput" class="search-input" placeholder="Поиск по тексту или автору..." autocomplete="off">
      </div>
      <div class="sort-options">
        <label><input type="radio" name="mobile-sort" value="newest" checked> Новые сначала</label>
        <label><input type="radio" name="mobile-sort" value="oldest"> Старые сначала</label>
      </div>
      <button id="applyFilterBtn" class="btn-primary apply-filter-btn">Применить фильтры</button>
    `;
    
    container.appendChild(filterContainer);
    
    const searchInput = filterContainer.querySelector('#mobileSearchInput');
    const radios = filterContainer.querySelectorAll('input[name="mobile-sort"]');
    const applyBtn = filterContainer.querySelector('#applyFilterBtn');
    
    if (this.searchTerm) {
      searchInput.value = this.searchTerm;
    }
    radios.forEach(r => {
      if (r.value === this.sortOrder) r.checked = true;
    });
    
    const applyFilters = () => {
      this.searchTerm = searchInput.value.toLowerCase();
      radios.forEach(r => {
        if (r.checked) this.sortOrder = r.value;
      });
      if (this.onFilterSortChange) {
        this.onFilterSortChange(this.searchTerm, this.sortOrder);
      }
      this.close();
    };
    
    applyBtn.addEventListener('click', applyFilters);
    
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        applyFilters();
      }
    });
    
    this.filterContainer = filterContainer;
  }

  getFilters() {
    return { searchTerm: this.searchTerm, sortOrder: this.sortOrder };
  }

  open() {
    this.menuElement.classList.add('open');
    this.overlay.style.display = 'block';
    this.isOpen = true;
  }

  close() {
    this.menuElement.classList.remove('open');
    this.overlay.style.display = 'none';
    this.isOpen = false;
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  destroy() {
    if (this.filterContainer) {
      this.filterContainer.innerHTML = '';
    }
  }
}