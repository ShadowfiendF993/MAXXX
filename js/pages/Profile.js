import { getUsers, getCurrentUser, getPostsForUser, getSelectedUserId, followUser, unfollowUser, isFollowing, updateUserProfile, togglePrivacy, getFollowers, getFollowing, getFollowersCount, getFollowingCount, canViewFollowers, canViewFollowing, getPendingFollowRequests, acceptFollowRequest, rejectFollowRequest, isFollowAccepted } from '../data/store.js';
import { getInitials } from '../data/utils.js';
import { Post } from '../components/Post.js';

export class Profile {
  constructor(onBack, onOpenProfile) {
    this.onBack = onBack;
    this.onOpenProfile = onOpenProfile;
    this.element = null;
  }

  render(container) {
    const userId = getSelectedUserId();
    const users = getUsers();
    const user = users.find(u => u.id === userId);
    const currentUser = getCurrentUser();
    const isOwner = currentUser && currentUser.id === userId;
    const isPrivate = user && user.isPrivate;
    const isSubscribed = currentUser ? isFollowing(currentUser.id, userId) : false;
    const hasPendingRequest = currentUser ? getPendingFollowRequests(userId).some(r => r.followerId === currentUser.id) : false;
    const isFollowAcceptedFlag = currentUser ? isFollowAccepted(currentUser.id, userId) : false;

    if (!user) {
      container.innerHTML = '<div>Пользователь не найден</div><button class="back-btn">Назад</button>';
      container.querySelector('.back-btn')?.addEventListener('click', () => this.onBack());
      return;
    }

    if (isPrivate && !isOwner) {
      if (hasPendingRequest) {
        container.innerHTML = `
          <button class="back-btn"><i class="fas fa-arrow-left"></i> Назад</button>
          <div class="profile-header" style="text-align:center; padding:40px;">
            <div class="profile-avatar" style="background-image: url(${user.avatar}); background-size: cover; background-position: center;">
              ${!user.avatar ? getInitials(user.name) : ''}
            </div>
            <h2>${user.name}</h2>
            <p>Запрос на подписку отправлен. Ожидайте подтверждения.</p>
          </div>
        `;
        container.querySelector('.back-btn')?.addEventListener('click', () => this.onBack());
        return;
      } else if (!isFollowAcceptedFlag && !hasPendingRequest) {
        container.innerHTML = `
          <button class="back-btn"><i class="fas fa-arrow-left"></i> Назад</button>
          <div class="profile-header" style="text-align:center; padding:40px;">
            <div class="profile-avatar" style="background-image: url(${user.avatar}); background-size: cover; background-position: center;">
              ${!user.avatar ? getInitials(user.name) : ''}
            </div>
            <h2>${user.name}</h2>
            <p>Этот аккаунт приватный. Подпишитесь, чтобы увидеть посты.</p>
            ${currentUser ? `<button id="subscribeBtn" class="btn-primary">Подписаться</button>` : ''}
          </div>
        `;
        if (currentUser) {
          const subBtn = container.querySelector('#subscribeBtn');
          subBtn.addEventListener('click', () => {
            followUser(currentUser.id, userId);
            this.render(container);
          });
        }
        container.querySelector('.back-btn')?.addEventListener('click', () => this.onBack());
        return;
      }
    }

    const userPosts = getPostsForUser(currentUser, userId);
    const avatarUrl = user.avatar || null;
    const followersCount = getFollowersCount(userId);
    const followingCount = getFollowingCount(userId);
    const canViewFol = canViewFollowers(user, currentUser);
    const canViewFoling = canViewFollowing(user, currentUser);

    const showPhone = isOwner || (user.showPhone !== false);
    const showEmail = isOwner || (user.showEmail !== false);
    const showCity = isOwner || (user.showCity !== false);

    const profileDiv = document.createElement('div');
    profileDiv.className = 'profile-view';
    profileDiv.innerHTML = `
      <button class="back-btn"><i class="fas fa-arrow-left"></i> Назад</button>
      <div class="profile-header">
        <div class="profile-avatar" style="background-image: url(${avatarUrl}); background-size: cover; background-position: center;">
          ${!avatarUrl ? getInitials(user.name) : ''}
        </div>
        <div class="profile-info">
          <h2>${user.name}</h2>
          <div>@${user.username}</div>
          ${showEmail ? `<div><i class="fas fa-envelope"></i> ${user.email}</div>` : '<div><i class="fas fa-lock"></i> Email скрыт</div>'}
          ${showPhone ? `<div><i class="fas fa-phone"></i> ${user.phone || 'Не указан'}</div>` : '<div><i class="fas fa-lock"></i> Телефон скрыт</div>'}
          ${showCity ? `<div><i class="fas fa-map-marker-alt"></i> ${user.city || 'Не указан'}</div>` : '<div><i class="fas fa-lock"></i> Город скрыт</div>'}
          ${user.bio ? `<div class="profile-bio"><i class="fas fa-info-circle"></i> ${user.bio}</div>` : ''}
          <div class="profile-stats">
            <div class="stat-item ${canViewFol ? 'clickable' : ''}" id="followersStat">
              <span class="stat-number">${followersCount}</span>
              <span class="stat-label">подписчиков</span>
            </div>
            <div class="stat-item ${canViewFoling ? 'clickable' : ''}" id="followingStat">
              <span class="stat-number">${followingCount}</span>
              <span class="stat-label">подписок</span>
            </div>
          </div>
          ${!isOwner && currentUser ? `<button id="followProfileBtn" class="btn-primary ${isSubscribed ? 'following' : ''}">${isSubscribed ? 'Отписаться' : 'Подписаться'}</button>` : ''}
        </div>
      </div>
      <h3>Посты пользователя (${userPosts.length})</h3>
      <div class="user-posts"></div>
    `;

    if (canViewFol) {
      const followersStat = profileDiv.querySelector('#followersStat');
      followersStat.addEventListener('click', () => {
        this.showUsersList('Подписчики', getFollowers(userId));
      });
    }

    if (canViewFoling) {
      const followingStat = profileDiv.querySelector('#followingStat');
      followingStat.addEventListener('click', () => {
        this.showUsersList('Подписки', getFollowing(userId));
      });
    }

    if (!isOwner && currentUser) {
      const followBtn = profileDiv.querySelector('#followProfileBtn');
      followBtn.addEventListener('click', () => {
        if (isSubscribed) {
          unfollowUser(currentUser.id, userId);
        } else {
          followUser(currentUser.id, userId);
        }
        this.render(container);
      });
    }

    if (isOwner && user.isLocal) {
      const editBtn = document.createElement('button');
      editBtn.className = 'btn-primary edit-profile-btn';
      editBtn.textContent = 'Редактировать профиль';
      profileDiv.querySelector('.profile-info').appendChild(editBtn);
      editBtn.addEventListener('click', () => {
        const modal = document.createElement('div');
        modal.className = 'modal edit-profile-modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
          <div class="modal-content">
            <span class="modal-close">&times;</span>
            <h3>Редактировать профиль</h3>
            <div class="form-group">
              <label>Аватар</label>
              <div class="avatar-upload">
                <div class="avatar-preview" id="avatarPreview" style="background-image: url(${user.avatar || ''});">
                  ${!user.avatar ? '<i class="fas fa-camera"></i>' : ''}
                </div>
                <input type="file" id="avatarInput" accept="image/jpeg,image/png" style="display: none;">
                <button type="button" id="uploadAvatarBtn" class="upload-avatar-btn">Загрузить фото</button>
              </div>
            </div>
            <div class="form-group">
              <label>Статус (bio)</label>
              <textarea id="bioInput" rows="3" placeholder="О себе...">${user.bio || ''}</textarea>
            </div>
            <div class="form-group">
              <label>Номер телефона</label>
              <input type="tel" id="phoneInput" placeholder="+7 (999) 123-45-67" value="${user.phone || ''}">
              <div class="error-message" id="phoneError" style="display:none"></div>
            </div>
            <div class="form-group">
              <label>Город</label>
              <input type="text" id="cityInput" placeholder="Ваш город" value="${user.city || ''}">
            </div>
            <div class="form-group">
              <label>Приватность аккаунта</label>
              <button id="privacyToggleBtn" class="privacy-toggle-btn">
                <i class="fas ${user.isPrivate ? 'fa-lock' : 'fa-globe'}"></i>
                ${user.isPrivate ? 'Приватный аккаунт' : 'Публичный аккаунт'}
              </button>
            </div>
            <div class="form-group">
              <label>Кому видна личная информация</label>
              <div class="custom-checkbox-group">
                <label class="custom-checkbox">
                  <input type="checkbox" id="showEmailCheckbox" ${user.showEmail !== false ? 'checked' : ''}>
                  <span class="checkmark"></span>
                  Показывать email
                </label>
                <label class="custom-checkbox">
                  <input type="checkbox" id="showPhoneCheckbox" ${user.showPhone !== false ? 'checked' : ''}>
                  <span class="checkmark"></span>
                  Показывать телефон
                </label>
                <label class="custom-checkbox">
                  <input type="checkbox" id="showCityCheckbox" ${user.showCity !== false ? 'checked' : ''}>
                  <span class="checkmark"></span>
                  Показывать город
                </label>
              </div>
            </div>
            <div class="form-group">
              <label>Кому видны списки</label>
              <div class="custom-checkbox-group">
                <label class="custom-checkbox">
                  <input type="checkbox" id="showFollowersCheckbox" ${user.showFollowers !== false ? 'checked' : ''}>
                  <span class="checkmark"></span>
                  Показывать список подписчиков
                </label>
                <label class="custom-checkbox">
                  <input type="checkbox" id="showFollowingCheckbox" ${user.showFollowing !== false ? 'checked' : ''}>
                  <span class="checkmark"></span>
                  Показывать список подписок
                </label>
              </div>
            </div>
            <div class="modal-buttons">
              <button id="saveProfileBtn" class="btn-primary">Сохранить изменения</button>
              <button id="cancelModalBtn" class="btn-secondary">Отмена</button>
            </div>
          </div>
        `;
        document.body.appendChild(modal);

        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('#cancelModalBtn');
        const saveBtn = modal.querySelector('#saveProfileBtn');
        const avatarInput = modal.querySelector('#avatarInput');
        const uploadBtn = modal.querySelector('#uploadAvatarBtn');
        const avatarPreview = modal.querySelector('#avatarPreview');
        const bioTextarea = modal.querySelector('#bioInput');
        const phoneInput = modal.querySelector('#phoneInput');
        const phoneError = modal.querySelector('#phoneError');
        const cityInput = modal.querySelector('#cityInput');
        const privacyBtn = modal.querySelector('#privacyToggleBtn');
        const showEmailCheckbox = modal.querySelector('#showEmailCheckbox');
        const showPhoneCheckbox = modal.querySelector('#showPhoneCheckbox');
        const showCityCheckbox = modal.querySelector('#showCityCheckbox');
        const showFollowersCheckbox = modal.querySelector('#showFollowersCheckbox');
        const showFollowingCheckbox = modal.querySelector('#showFollowingCheckbox');
        let newAvatar = user.avatar || null;
        let newPrivacy = user.isPrivate;

        const validatePhone = (phone) => {
          if (!phone || phone.trim() === '') return true;
          let raw = phone.trim();
          let cleaned = raw.replace(/[^\d+]/g, '');
          if (cleaned.startsWith('+')) {
            cleaned = cleaned.substring(1);
          }
          let digits = cleaned.replace(/\D/g, '');
          if (digits.length !== 11) return false;
          if (digits[0] === '8') {
            digits = '7' + digits.substring(1);
          }
          if (digits[0] !== '7' || digits[1] !== '9') return false;
          return true;
        };

        const formatPhoneForDisplay = (phone) => {
          if (!phone) return '';
          let digits = phone.replace(/[^\d+]/g, '');
          if (digits.startsWith('+')) {
            digits = digits.substring(1);
          }
          digits = digits.replace(/\D/g, '');
          if (digits.length === 0) return '';
          if (digits.length === 11) {
            let first = digits[0];
            if (first === '8') first = '7';
            const rest = digits.substring(1);
            return `+${first} (${rest.slice(0,3)}) ${rest.slice(3,6)}-${rest.slice(6,8)}-${rest.slice(8,10)}`;
          } else {
            let first = digits[0] || '';
            if (first === '8') first = '7';
            if (digits.length <= 1) {
              return `+${first}`;
            } else if (digits.length <= 4) {
              return `+${first} (${digits.slice(1)}`;
            } else if (digits.length <= 7) {
              return `+${first} (${digits.slice(1,4)}) ${digits.slice(4)}`;
            } else if (digits.length <= 9) {
              return `+${first} (${digits.slice(1,4)}) ${digits.slice(4,7)}-${digits.slice(7)}`;
            } else {
              return `+${first} (${digits.slice(1,4)}) ${digits.slice(4,7)}-${digits.slice(7,9)}-${digits.slice(9,11)}`;
            }
          }
        };

        const formatPhoneForSave = (phone) => {
          if (!phone) return '';
          let digits = phone.replace(/[^\d]/g, '');
          if (digits.length === 11) {
            if (digits[0] === '8') {
              digits = '7' + digits.substring(1);
            }
            return digits;
          }
          return phone;
        };

        const clearPhoneError = () => {
          phoneError.style.display = 'none';
          phoneInput.classList.remove('error');
        };

        const showPhoneError = (message) => {
          phoneError.textContent = message;
          phoneError.style.display = 'block';
          phoneInput.classList.add('error');
        };

        if (phoneInput.value) {
          phoneInput.value = formatPhoneForDisplay(phoneInput.value);
        }

        phoneInput.addEventListener('input', (e) => {
          const cursorPos = e.target.selectionStart;
          const rawValue = e.target.value;
          const formatted = formatPhoneForDisplay(rawValue);
          if (formatted !== rawValue) {
            phoneInput.value = formatted;
            const newPos = cursorPos + (formatted.length - rawValue.length);
            phoneInput.setSelectionRange(newPos, newPos);
          }
          clearPhoneError();
        });

        phoneInput.addEventListener('blur', () => {
          if (phoneInput.value && !validatePhone(phoneInput.value)) {
            showPhoneError('Номер должен быть в формате +7 (XXX) XXX-XX-XX');
          } else {
            clearPhoneError();
          }
        });

        uploadBtn.addEventListener('click', () => {
          avatarInput.click();
        });

        avatarInput.addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              newAvatar = ev.target.result;
              avatarPreview.style.backgroundImage = `url(${newAvatar})`;
              avatarPreview.innerHTML = '';
            };
            reader.readAsDataURL(file);
          }
        });

        privacyBtn.addEventListener('click', () => {
          newPrivacy = !newPrivacy;
          privacyBtn.innerHTML = `<i class="fas ${newPrivacy ? 'fa-lock' : 'fa-globe'}"></i> ${newPrivacy ? 'Приватный аккаунт' : 'Публичный аккаунт'}`;
        });

        const closeModal = () => modal.remove();

        saveBtn.addEventListener('click', () => {
          let phoneValid = true;
          if (phoneInput.value && !validatePhone(phoneInput.value)) {
            showPhoneError('Номер должен быть в формате +7 (XXX) XXX-XX-XX');
            phoneValid = false;
          }

          if (!phoneValid) return;

          updateUserProfile(user.id, {
            avatar: newAvatar,
            bio: bioTextarea.value,
            phone: formatPhoneForSave(phoneInput.value),
            city: cityInput.value,
            showEmail: showEmailCheckbox.checked,
            showPhone: showPhoneCheckbox.checked,
            showCity: showCityCheckbox.checked,
            showFollowers: showFollowersCheckbox.checked,
            showFollowing: showFollowingCheckbox.checked
          });
          if (newPrivacy !== user.isPrivate) {
            togglePrivacy();
          }
          modal.remove();
          this.render(container);
        });

        closeBtn.addEventListener('click', closeModal);
        cancelBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
      });
    }

    const postsContainer = profileDiv.querySelector('.user-posts');
    userPosts.forEach(post => {
      const postComp = new Post(post, (id) => {
        if (this.onOpenProfile) this.onOpenProfile(id);
      }, () => {});
      postsContainer.appendChild(postComp.render());
    });
    const backBtn = profileDiv.querySelector('.back-btn');
    backBtn.addEventListener('click', () => this.onBack());
    container.innerHTML = '';
    container.appendChild(profileDiv);
    return profileDiv;
  }

  showUsersList(title, usersList) {
    if (!usersList || usersList.length === 0) {
      return;
    }

    const modal = document.createElement('div');
    modal.className = 'modal users-list-modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
      <div class="modal-content">
        <span class="modal-close">&times;</span>
        <h3>${title} (${usersList.length})</h3>
        <div class="users-list-modal-container">
          ${usersList.map(user => `
            <div class="user-list-item" data-userid="${user.id}">
              <div class="user-list-avatar" style="background-image: url(${user.avatar}); background-size: cover; background-position: center;">
                ${!user.avatar ? getInitials(user.name) : ''}
              </div>
              <div class="user-list-info">
                <div class="user-list-name">${user.name}</div>
                <div class="user-list-username">@${user.username}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => modal.remove());

    modal.querySelectorAll('.user-list-item').forEach(item => {
      item.addEventListener('click', () => {
        const userId = parseInt(item.dataset.userid);
        modal.remove();
        if (this.onOpenProfile) this.onOpenProfile(userId);
      });
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  }
}