import { logoutUser } from '../utils/store.js';

export class AvatarMenu {
  constructor(user, onAuthChange, onNavigate) {
    this.user = user;
    this.onAuthChange = onAuthChange;
    this.onNavigate = onNavigate;
    this.element = null;
  }

  render() {
    const menu = document.createElement('div');
    menu.className = 'avatar-dropdown';
    menu.innerHTML = `
      <div class="avatar-dropdown-item" data-action="profile">
        <i class="fas fa-user"></i> Профиль
      </div>
      <div class="avatar-dropdown-divider"></div>
      <div class="avatar-dropdown-item" data-action="logout">
        <i class="fas fa-sign-out-alt"></i> Выйти
      </div>
    `;
    menu.querySelector('[data-action="profile"]').addEventListener('click', () => {
      this.onNavigate('profile', this.user.id);
      menu.remove();
    });
    menu.querySelector('[data-action="logout"]').addEventListener('click', () => {
      logoutUser();
      if (this.onAuthChange) this.onAuthChange();
      menu.remove();
    });
    this.element = menu;
    return menu;
  }

  show(trigger) {
    const rect = trigger.getBoundingClientRect();
    this.element.style.position = 'absolute';
    this.element.style.top = `${rect.bottom + window.scrollY}px`;
    this.element.style.right = `${window.innerWidth - rect.right}px`;
    document.body.appendChild(this.element);
    const closeHandler = (e) => {
      if (!this.element.contains(e.target) && !trigger.contains(e.target)) {
        this.element.remove();
        document.removeEventListener('click', closeHandler);
      }
    };
    setTimeout(() => document.addEventListener('click', closeHandler), 0);
  }
}