import { subscribe } from '../utils/store.js';

export class FilterSort {
  constructor(onFilterSortChange) {
    this.searchTerm = '';
    this.sortOrder = 'newest';
    this.onChange = onFilterSortChange;
    this.element = null;
    this.unsubscribe = null;
  }

  render(container) {
    if (!this.element) {
      this.element = document.createElement('div');
      this.element.className = 'filter-sort-panel';
      this.element.innerHTML = `
        <div class="search-box">
          <input type="text" class="search-input" placeholder="Поиск по тексту или автору..." autocomplete="off">
        </div>
        <div class="sort-options">
          <label><input type="radio" name="sort" value="newest" checked> Новые сначала</label>
          <label><input type="radio" name="sort" value="oldest"> Старые сначала</label>
        </div>
      `;
      const searchInput = this.element.querySelector('.search-input');
      const radios = this.element.querySelectorAll('input[name="sort"]');
      
      const handleChange = () => {
        this.searchTerm = searchInput.value.toLowerCase();
        radios.forEach(r => {
          if (r.checked) this.sortOrder = r.value;
        });
        if (this.onChange) {
          this.onChange(this.searchTerm, this.sortOrder);
        }
      };
      
      searchInput.addEventListener('input', handleChange);
      radios.forEach(radio => {
        radio.addEventListener('change', handleChange);
      });
    }
    
    const searchInput = this.element.querySelector('.search-input');
    if (searchInput && searchInput.value !== this.searchTerm) {
      searchInput.value = this.searchTerm;
    }
    const radios = this.element.querySelectorAll('input[name="sort"]');
    radios.forEach(r => {
      if (r.value === this.sortOrder) r.checked = true;
    });
    
    if (container && !this.element.parentNode) {
      container.appendChild(this.element);
    }
    
    if (!this.unsubscribe) {
      this.unsubscribe = subscribe(() => {
        if (this.onChange) {
          this.onChange(this.searchTerm, this.sortOrder);
        }
      });
    }
    
    return this.element;
  }

  updateFromExternal(searchTerm, sortOrder) {
    this.searchTerm = searchTerm;
    this.sortOrder = sortOrder;
    
    const searchInput = this.element?.querySelector('.search-input');
    if (searchInput) {
      searchInput.value = searchTerm;
    }
    const radios = this.element?.querySelectorAll('input[name="sort"]');
    if (radios) {
      radios.forEach(r => {
        if (r.value === sortOrder) r.checked = true;
      });
    }
  }

  getFilters() {
    return { searchTerm: this.searchTerm, sortOrder: this.sortOrder };
  }
  
  destroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }
}