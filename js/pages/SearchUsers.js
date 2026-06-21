import { getUsers, getCurrentUser, followUser, unfollowUser, isFollowing, getPendingFollowRequests, isFollowAccepted } from '../data/store.js';
import { getInitials } from '../data/utils.js';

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
        let buttonHtml = '';
        if (currentUser) {
          const isFollowed = isFollowing(currentUser.id, user.id);
          const isAccepted = isFollowAccepted(currentUser.id, user.id);
          const pendingRequests = getPendingFollowRequests(user.id);
          const hasPending = pendingRequests.some(r => r.followerId === currentUser.id);
          if (isFollowed && isAccepted) {
            buttonHtml = `<button class="follow-btn following" data-userid="${user.id}">Отписаться</button>`;
          } else if (isFollowed && !isAccepted) {
            buttonHtml = `<button class="follow-btn pending" data-userid="${user.id}" disabled>Ожидает подтверждения</button>`;
          } else if (hasPending) {
            buttonHtml = `<button class="follow-btn pending" data-userid="${user.id}" disabled>Запрос отправлен</button>`;
          } else {
            buttonHtml = `<button class="follow-btn" data-userid="${user.id}">Подписаться</button>`;
          }
        }
        return `
          <div class="user-card" data-userid="${user.id}">
            <div class="user-avatar" style="background-image: url(${user.avatar}); background-size: cover; background-position: center;">
              ${!user.avatar ? getInitials(user.name) : ''}
            </div>
            <div class="user-info">
              <div class="user-name">${user.name}</div>
              <div class="user-username">@${user.username}</div>
              ${user.isPrivate ? '<div class="private-badge">🔒 Приватный</div>' : ''}
              <div class="user-bio">${user.bio ? user.bio.substring(0, 60) + (user.bio.length > 60 ? '...' : '') : ''}</div>
            </div>
            ${buttonHtml}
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

      usersList.querySelectorAll('.follow-btn:not(.pending)').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const userId = parseInt(btn.dataset.userid);
          if (btn.classList.contains('following')) {
            unfollowUser(currentUser.id, userId);
          } else {
            followUser(currentUser.id, userId);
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