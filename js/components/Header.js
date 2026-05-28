import { getCurrentUser } from '../utils/store.js';
import { AuthModal } from './AuthModal.js';
import { AvatarMenu } from './AvatarMenu.js';

export class Header {
  constructor(onMobileFilterClick, onAuthChange, onNavigate) {
    this.onMobileFilterClick = onMobileFilterClick;
    this.onAuthChange = onAuthChange;
    this.onNavigate = onNavigate;
    this.element = null;
  }

  render() {
    const currentUser = getCurrentUser();
    this.element = document.createElement('header');
    this.element.className = 'main-header';
    this.element.innerHTML = `
      <div class="container header-container">
        <h1 class="logo" id="logoLink">MAXXX</h1>
        <div class="header-actions">
          <button id="themeToggleBtn" class="theme-toggle">
            <i class="fas fa-moon"></i> <span>Тема</span>
          </button>
          <button id="searchUsersBtn" class="theme-toggle">
            <i class="fas fa-search"></i> <span>Поиск</span>
          </button>
          <div id="authSection"></div>
          <button id="mobileFilterBtn" class="mobile-filter-btn" aria-label="Открыть фильтры">
            <i class="fas fa-sliders-h"></i>
          </button>
        </div>
      </div>
    `;
    const authSection = this.element.querySelector('#authSection');
    this.updateAuthSection(authSection, currentUser);

    const logoLink = this.element.querySelector('#logoLink');
    logoLink.addEventListener('click', () => {
      if (this.onNavigate) this.onNavigate('feed');
    });

    const mobileBtn = this.element.querySelector('#mobileFilterBtn');
    if (mobileBtn && this.onMobileFilterClick) {
      mobileBtn.addEventListener('click', this.onMobileFilterClick);
    }

    const themeBtn = this.element.querySelector('#themeToggleBtn');
    themeBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      localStorage.setItem('blogic-theme', isDark ? 'dark' : 'light');
    });
    const savedTheme = localStorage.getItem('blogic-theme');
    if (savedTheme === 'dark') document.body.classList.add('dark-theme');

    const searchBtn = this.element.querySelector('#searchUsersBtn');
    searchBtn.addEventListener('click', () => {
      if (this.onNavigate) this.onNavigate('search');
    });

    return this.element;
  }

  updateAuthSection(container, user) {
    if (user) {
      const avatarInitials = (user.name || user.username).slice(0,2).toUpperCase();
      const avatarUrl = user.avatar || null;
      container.innerHTML = `
        <div class="avatar-menu-trigger">
          <div class="avatar-small" style="background-image: url(${avatarUrl}); background-size: cover; background-position: center;">
            ${!avatarUrl ? avatarInitials : ''}
          </div>
        </div>
      `;
      const trigger = container.querySelector('.avatar-menu-trigger');
      trigger.addEventListener('click', () => {
        const oldMenu = document.querySelector('.avatar-dropdown');
        if (oldMenu) oldMenu.remove();
        const menu = new AvatarMenu(user, this.onAuthChange, this.onNavigate);
        document.body.appendChild(menu.render());
        menu.show(trigger);
      });
    } else {
      container.innerHTML = `<button id="showAuthBtn" class="theme-toggle">Войти / Регистрация</button>`;
      const authBtn = container.querySelector('#showAuthBtn');
      authBtn.addEventListener('click', () => {
        const modal = new AuthModal((newUser) => {
          if (this.onAuthChange) this.onAuthChange();
        });
        document.body.appendChild(modal.render());
      });
    }
  }

  update() {
    const authSection = this.element?.querySelector('#authSection');
    if (authSection) this.updateAuthSection(authSection, getCurrentUser());
  }
}