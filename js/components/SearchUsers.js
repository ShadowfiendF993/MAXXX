import { getUsers, getCurrentUser, followUser, unfollowUser, isFollowing } from '../utils/store.js';
import { getInitials } from '../utils/utils.js';

export class SearchUsers {
  constructor(onClose, onOpenProfile) {
    this.onClose = onClose;
    this.onOpenProfile = onOpenProfile;
    this.element = null;
  }

  render(container) {
    const div = document.createElement('div');
    div.className = 'search-users-view';
    div.innerHTML = `
      <button class="back-btn" id="searchBackBtn"><i class="fas fa-arrow-left"></i> Назад к ленте</button>
      <h2>Поиск пользователей</h2>
      <div class="search-box">
        <input type="text" id="searchUsersInput" placeholder="Введите имя или @username...">
      </div>
      <div id="usersList" class="users-list"></div>
    `;
    
    const backBtn = div.querySelector('#searchBackBtn');
    backBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof this.onClose === 'function') {
        this.onClose();
      }
    });
    
    const searchInput = div.querySelector('#searchUsersInput');
    const usersList = div.querySelector('#usersList');
    const currentUser = getCurrentUser();

    const renderUsers = (query) => {
      const allUsers = getUsers();
      let filtered = allUsers.filter(u => 
        u.name.toLowerCase().includes(query) || u.username.toLowerCase().includes(query)
      );
      if (currentUser) {
        filtered = filtered.filter(u => u.id !== currentUser.id);
      }
      usersList.innerHTML = filtered.map(user => {
        const followed = currentUser ? isFollowing(currentUser.id, user.id) : false;
        return `
          <div class="user-card" data-userid="${user.id}">
            <div class="user-avatar" style="background-image: url(${user.avatar}); background-size: cover; background-position: center;">
              ${!user.avatar ? getInitials(user.name) : ''}
            </div>
            <div class="user-info">
              <div class="user-name">${user.name}</div>
              <div class="user-username">@${user.username}</div>
              <div class="user-bio">${user.bio ? user.bio.substring(0, 60) + (user.bio.length > 60 ? '...' : '') : ''}</div>
            </div>
            ${currentUser ? `<button class="follow-btn ${followed ? 'following' : ''}" data-userid="${user.id}">${followed ? 'Отписаться' : 'Подписаться'}</button>` : ''}
          </div>
        `;
      }).join('');
      
      usersList.querySelectorAll('.user-card').forEach(card => {
        card.addEventListener('click', (e) => {
          if (e.target.classList.contains('follow-btn')) return;
          const userId = parseInt(card.dataset.userid);
          if (this.onOpenProfile) this.onOpenProfile(userId);
        });
      });
      
      usersList.querySelectorAll('.follow-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const userId = parseInt(btn.dataset.userid);
          if (btn.classList.contains('following')) {
            unfollowUser(currentUser.id, userId);
            showToast('Вы отписались от пользователя');
          } else {
            followUser(currentUser.id, userId);
            showToast('Вы подписались на пользователя');
          }
          renderUsers(searchInput.value.toLowerCase());
        });
      });
    };

    searchInput.addEventListener('input', (e) => renderUsers(e.target.value.toLowerCase()));
    renderUsers('');
    container.innerHTML = '';
    container.appendChild(div);
    return div;
  }
}

function showToast(message) {
  const existingToast = document.querySelector('.custom-toast');
  if (existingToast) existingToast.remove();
  const toast = document.createElement('div');
  toast.className = 'custom-toast';
  toast.innerHTML = `
    <div class="toast-content">
      <i class="fas fa-check-circle"></i>
      <span>${message}</span>
    </div>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}