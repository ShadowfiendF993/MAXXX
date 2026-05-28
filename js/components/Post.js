import { formatDate, getUserById, getInitials } from '../utils/utils.js';
import { getUsers, getCurrentUser, toggleLike, getLikes, getLikeDetails, addComment, getComments, subscribe } from '../utils/store.js';
import { CommentForm } from './CommentForm.js';

export class Post {
  constructor(postData, onOpenProfile, onCommentsToggle) {
    this.post = postData;
    this.onOpenProfile = onOpenProfile;
    this.onCommentsToggle = onCommentsToggle;
    this.commentsOpen = false;
    this.likeModalOpen = false;
    this.element = null;
    this.unsubscribe = subscribe(() => this.updateUI());
  }

  render() {
    const users = getUsers();
    const author = getUserById(users, this.post.userId);
    if (!author) return document.createElement('div');
    const avatarInitials = getInitials(author.name);
    const authorAvatar = author.avatar || null;
    const likesData = getLikes(this.post.id);
    const commentsCount = getComments(this.post.id).length;
    const currentUser = getCurrentUser();
    const isLoggedIn = !!currentUser;

    const container = document.createElement('div');
    container.className = 'post-card';
    container.innerHTML = `
      <div class="post-header" data-userid="${author.id}">
        <div class="avatar" style="background-image: url(${authorAvatar}); background-size: cover; background-position: center;">
          ${!authorAvatar ? avatarInitials : ''}
        </div>
        <div class="post-author-info">
          <div class="post-author-name">${author.name}</div>
          <div class="post-author-username">@${author.username}</div>
        </div>
        <div class="post-date">${formatDate(this.post.date)}</div>
      </div>
      <div class="post-text">${escapeHtml(this.post.text)}</div>
      ${this.post.image ? `<img src="${this.post.image}" class="post-image" alt="post image">` : ''}
      <div class="post-actions">
        <button class="action-btn like-btn ${likesData.likedByCurrent ? 'liked' : ''}" data-action="like" ${!isLoggedIn ? 'disabled title="Войдите, чтобы поставить лайк"' : ''}>
          <i class="fas fa-heart"></i> <span class="likes-count">${likesData.count}</span>
        </button>
        <button class="action-btn comment-toggle-btn" data-action="comments">
          <i class="fas fa-comment"></i> <span class="comments-count">${commentsCount}</span>
        </button>
      </div>
      <div class="comments-section ${this.commentsOpen ? 'open' : ''}">
        <div class="comments-list"></div>
        <div class="comment-form-container"></div>
      </div>
    `;

    const likeBtn = container.querySelector('.like-btn');
    if (likeBtn && isLoggedIn) {
      likeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleLike(this.post.id);
        showToast(likesData.likedByCurrent ? 'Лайк убран' : 'Лайк поставлен');
      });
      
      likeBtn.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        this.showLikeModal(container);
      });
    }

    likeBtn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.showLikeModal(container);
    });

    const commentToggle = container.querySelector('.comment-toggle-btn');
    commentToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      this.commentsOpen = !this.commentsOpen;
      const section = container.querySelector('.comments-section');
      if (this.commentsOpen) {
        section.classList.add('open');
        this.renderComments(container);
        if (this.onCommentsToggle) this.onCommentsToggle(this.post.id);
      } else {
        section.classList.remove('open');
      }
    });

    const header = container.querySelector('.post-header');
    header.addEventListener('click', () => {
      this.onOpenProfile(author.id);
    });

    this.element = container;
    if (this.commentsOpen) this.renderComments(container);
    return container;
  }

  showLikeModal(container) {
    const likeDetails = getLikeDetails(this.post.id);
    if (likeDetails.length === 0) {
      showToast('Нет лайков');
      return;
    }
    
    const existingModal = document.querySelector('.like-modal');
    if (existingModal) existingModal.remove();
    
    const modal = document.createElement('div');
    modal.className = 'modal like-modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
      <div class="modal-content">
        <span class="modal-close">&times;</span>
        <h3>Понравилось ${likeDetails.length} пользователям</h3>
        <div class="like-list">
          ${likeDetails.map(like => `
            <div class="like-item" data-userid="${like.userId}">
              <div class="like-avatar" style="background-image: url(${like.userAvatar}); background-size: cover; background-position: center;">
                ${!like.userAvatar ? getInitials(like.userName) : ''}
              </div>
              <div class="like-name">${like.userName}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => modal.remove());
    
    modal.querySelectorAll('.like-item').forEach(item => {
      item.addEventListener('click', () => {
        const userId = parseInt(item.dataset.userid);
        this.onOpenProfile(userId);
        modal.remove();
      });
    });
    
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  }

  renderComments(container) {
    const commentsList = container.querySelector('.comments-list');
    const comments = getComments(this.post.id);
    const allUsers = getUsers();
    
    commentsList.innerHTML = comments.map(c => {
      const author = allUsers.find(u => u.id === c.authorId);
      const avatar = c.authorAvatar || (author ? author.avatar : null);
      const initials = author ? getInitials(author.name) : getInitials(c.author);
      return `
        <div class="comment-item" data-userid="${c.authorId}">
          <div class="comment-avatar" style="background-image: url(${avatar}); background-size: cover; background-position: center;">
            ${!avatar ? initials : ''}
          </div>
          <div class="comment-content">
            <div class="comment-author">${escapeHtml(c.author)}</div>
            <div class="comment-text">${escapeHtml(c.text)}</div>
            <div class="comment-date">${formatDate(c.date)}</div>
          </div>
        </div>
      `;
    }).join('') || '<div class="comment-item">Нет комментариев</div>';
    
    commentsList.querySelectorAll('.comment-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.comment-form-container')) return;
        const userId = parseInt(item.dataset.userid);
        if (userId) this.onOpenProfile(userId);
      });
    });
    
    const formContainer = container.querySelector('.comment-form-container');
    if (!formContainer.hasChildNodes()) {
      const currentUser = getCurrentUser();
      if (currentUser) {
        const commentForm = new CommentForm((text) => {
          addComment(this.post.id, text, currentUser.name, currentUser.avatar);
          this.renderComments(container);
          const countSpan = container.querySelector('.comments-count');
          if (countSpan) countSpan.textContent = getComments(this.post.id).length;
          showToast('Комментарий добавлен');
        });
        formContainer.appendChild(commentForm.render());
      } else {
        formContainer.innerHTML = '<p class="error-message">Войдите, чтобы комментировать</p>';
      }
    }
  }

  updateUI() {
    if (!this.element) return;
    const likesData = getLikes(this.post.id);
    this.likesData = likesData;
    const likeBtn = this.element.querySelector('.like-btn');
    const likeCountSpan = this.element.querySelector('.likes-count');
    if (likeBtn) {
      if (likesData.likedByCurrent) likeBtn.classList.add('liked');
      else likeBtn.classList.remove('liked');
      if (likeCountSpan) likeCountSpan.textContent = likesData.count;
    }
    const commentsCountSpan = this.element.querySelector('.comments-count');
    if (commentsCountSpan) commentsCountSpan.textContent = getComments(this.post.id).length;
    if (this.commentsOpen) this.renderComments(this.element);
  }
}

function escapeHtml(str) {
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

function showToast(message) {
  const existingToast = document.querySelector('.custom-toast');
  if (existingToast) existingToast.remove();
  const toast = document.createElement('div');
  toast.className = 'custom-toast';
  toast.innerHTML = `
    <div class="toast-content">
      <i class="fas fa-info-circle"></i>
      <span>${message}</span>
    </div>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}