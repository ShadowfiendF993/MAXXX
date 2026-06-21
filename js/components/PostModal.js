import { getPosts, getComments, getLikes } from '../data/store.js';
import { formatDate, getUserById, getInitials } from '../data/utils.js';
import { getUsers } from '../data/store.js';

export class PostModal {
  constructor(postId, onClose, onOpenProfile) {
    this.postId = postId;
    this.onClose = onClose;
    this.onOpenProfile = onOpenProfile;
    this.element = null;
  }

  render() {
    const post = getPosts().find(p => p.id === this.postId);
    if (!post) {
      const div = document.createElement('div');
      div.textContent = 'Пост не найден';
      return div;
    }
    const users = getUsers();
    const author = getUserById(users, post.userId);
    if (!author) return document.createElement('div');

    const modal = document.createElement('div');
    modal.className = 'modal post-modal';
    modal.style.display = 'flex';
    const avatarInitials = getInitials(author.name);
    const authorAvatar = author.avatar || null;
    const avatarStyle = authorAvatar ? `background-image: url(${authorAvatar}); background-size: cover; background-position: center;` : '';
    const likesData = getLikes(post.id);
    const comments = getComments(post.id);
    modal.innerHTML = `
      <div class="modal-content" style="max-height: 80vh; overflow-y: auto; padding: 0;">
        <span class="modal-close" style="position: sticky; top: 12px; right: 12px; float: right; z-index: 10; background: var(--bg-secondary); border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; margin: 8px;">&times;</span>
        <div class="post-card" style="margin:0; border: none; box-shadow: none; padding: 16px; padding-top: 0;">
          <div class="post-header" data-userid="${author.id}">
            <div class="avatar" style="${avatarStyle}">
              ${!authorAvatar ? avatarInitials : ''}
            </div>
            <div class="post-author-info">
              <div class="post-author-name">${author.name}</div>
              <div class="post-author-username">@${author.username}</div>
            </div>
            <div class="post-date">${formatDate(post.date)}</div>
          </div>
          <div class="post-text" style="margin-bottom: 12px; word-break: break-word; white-space: pre-wrap;">${post.text}</div>
          ${post.image ? `<img src="${post.image}" class="post-image" style="max-width:100%; border-radius:12px; margin-bottom:12px;">` : ''}
          <div class="post-actions" style="display:flex; gap:24px; border-top:1px solid var(--border); padding-top:12px; margin-top:8px;">
            <span><i class="fas fa-heart" style="color:#3b82f6;"></i> ${likesData.count}</span>
            <span><i class="fas fa-comment"></i> ${comments.length}</span>
          </div>
          <div class="comments-section" style="display:block; border-top: 1px solid var(--border); padding-top:12px; margin-top:8px;">
            <div class="comments-list">
              ${comments.map(c => {
                const cAvatar = c.authorAvatar || null;
                const cAvatarStyle = cAvatar ? `background-image: url(${cAvatar}); background-size: cover; background-position: center;` : '';
                return `
                  <div class="comment-item" data-userid="${c.authorId}" style="display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); cursor: pointer;">
                    <div class="comment-avatar" style="width: 36px; height: 36px; border-radius: 50%; background-color: var(--accent); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 0.8rem; flex-shrink: 0; ${cAvatarStyle}">
                      ${!cAvatar ? getInitials(c.author) : ''}
                    </div>
                    <div class="comment-content" style="flex: 1; min-width: 0;">
                      <div class="comment-author" style="font-weight: 600; font-size: 0.85rem; margin-bottom: 4px;">${c.author}</div>
                      <div class="comment-text" style="font-size: 0.9rem; margin-bottom: 4px; word-wrap: break-word; white-space: pre-wrap; word-break: break-word; overflow-wrap: break-word;">${c.text}</div>
                      <div class="comment-date" style="font-size: 0.7rem; color: var(--text-secondary);">${formatDate(c.date)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => {
      modal.remove();
      if (this.onClose) this.onClose();
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
        if (this.onClose) this.onClose();
      }
    });

    const header = modal.querySelector('.post-header');
    header.addEventListener('click', () => {
      if (this.onOpenProfile) {
        this.onOpenProfile(author.id);
        modal.remove();
      }
    });

    modal.querySelectorAll('.comment-item').forEach(item => {
      item.addEventListener('click', () => {
        const userId = parseInt(item.dataset.userid);
        if (this.onOpenProfile && userId) {
          this.onOpenProfile(userId);
          modal.remove();
        }
      });
    });

    this.element = modal;
    return modal;
  }
}