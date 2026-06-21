import { getCurrentUser, getNotifications, markNotificationRead, markAllNotificationsRead, getUsers, acceptFollowRequest, rejectFollowRequest, getPendingFollowRequests } from '../data/store.js';
import { formatDate, getInitials } from '../data/utils.js';
import { PostModal } from '../components/PostModal.js';

export class Notifications {
  constructor(onBack, onOpenProfile) {
    this.onBack = onBack;
    this.onOpenProfile = onOpenProfile;
    this.element = null;
  }

  render(container) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      container.innerHTML = '<p>Войдите в аккаунт для просмотра уведомлений</p>';
      return;
    }

    const div = document.createElement('div');
    div.className = 'notifications-view';
    div.innerHTML = `
      <button class="back-btn"><i class="fas fa-arrow-left"></i> Назад</button>
      <h2>Уведомления</h2>
      <button id="markAllReadBtn" class="mark-all-read-btn">Отметить все прочитанными</button>
      <div id="notificationsList"></div>
    `;

    const backBtn = div.querySelector('.back-btn');
    backBtn.addEventListener('click', () => this.onBack());

    const markAllBtn = div.querySelector('#markAllReadBtn');
    markAllBtn.addEventListener('click', () => {
      markAllNotificationsRead(currentUser.id);
      this.renderNotifications(div.querySelector('#notificationsList'));
    });

    container.innerHTML = '';
    container.appendChild(div);

    this.renderNotifications(div.querySelector('#notificationsList'));
    return div;
  }

  renderNotifications(container) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const notifs = getNotifications(currentUser.id);
    const pendingRequests = getPendingFollowRequests(currentUser.id);

    let items = [];

    pendingRequests.forEach(req => {
      if (!req || typeof req !== 'object' || !req.followerId) return;
      const follower = getUsers().find(u => u.id === req.followerId);
      if (!follower) return;
      items.push({
        id: `req_${req.followerId}`,
        timestamp: req.timestamp || new Date().toISOString(),
        type: 'follow_request',
        fromUser: follower,
        reqData: req,
        read: false
      });
    });

    notifs.forEach(n => {
      if (n.type === 'follow_request') return;
      const fromUser = n.fromUserId ? getUsers().find(u => u.id === n.fromUserId) : null;
      items.push({
        id: n.id,
        timestamp: n.timestamp,
        type: n.type,
        text: n.text,
        postId: n.postId,
        fromUser: fromUser,
        read: n.read,
        notifData: n
      });
    });

    items.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (items.length === 0) {
      container.innerHTML = '<div class="no-notifications">У вас пока нет уведомлений</div>';
      return;
    }

    const list = document.createElement('div');
    list.className = 'notifications-list';

    items.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = `notification-item ${item.read ? 'read' : 'unread'}`;

      if (item.type === 'follow_request') {
        const name = item.fromUser ? item.fromUser.name : 'Неизвестный';
        const avatar = item.fromUser && item.fromUser.avatar ? item.fromUser.avatar : null;
        const initials = item.fromUser ? getInitials(item.fromUser.name) : '?';
        const avatarStyle = avatar ? `background-image: url(${avatar}); background-size: cover; background-position: center;` : '';

        itemDiv.innerHTML = `
          <div class="notification-avatar" style="${avatarStyle} cursor: pointer;" data-userid="${item.fromUser ? item.fromUser.id : ''}">
            ${!avatar ? initials : ''}
          </div>
          <div class="notification-content">
            <div class="notification-text"><strong>${name}</strong> хочет подписаться на вас.</div>
            <div class="notification-actions">
              <button class="accept-follow-btn" data-follower="${item.reqData ? item.reqData.followerId : ''}">Принять</button>
              <button class="reject-follow-btn" data-follower="${item.reqData ? item.reqData.followerId : ''}">Отклонить</button>
            </div>
            <div class="notification-date">${formatDate(item.timestamp)}</div>
          </div>
        `;
        const acceptBtn = itemDiv.querySelector('.accept-follow-btn');
        acceptBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const followerId = parseInt(acceptBtn.dataset.follower);
          if (followerId) {
            acceptFollowRequest(currentUser.id, followerId);
            this.renderNotifications(container);
          }
        });
        const rejectBtn = itemDiv.querySelector('.reject-follow-btn');
        rejectBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const followerId = parseInt(rejectBtn.dataset.follower);
          if (followerId) {
            rejectFollowRequest(currentUser.id, followerId);
            this.renderNotifications(container);
          }
        });
        const avatarDiv = itemDiv.querySelector('.notification-avatar');
        if (avatarDiv && item.fromUser) {
          avatarDiv.addEventListener('click', (e) => {
            e.stopPropagation();
            this.onOpenProfile(item.fromUser.id);
          });
        }
      } else {
        let icon = '';
        if (item.type === 'like' || item.type === 'like_comment') icon = '❤️';
        else if (item.type === 'comment') icon = '💬';
        else if (item.type === 'follow_accepted') icon = '✅';
        else icon = '📢';

        const fromName = item.fromUser ? item.fromUser.name : 'Система';
        const avatar = item.fromUser && item.fromUser.avatar ? item.fromUser.avatar : null;
        const initials = item.fromUser ? getInitials(fromName) : '?';
        const avatarStyle = avatar ? `background-image: url(${avatar}); background-size: cover; background-position: center;` : '';

        itemDiv.innerHTML = `
          <div class="notification-avatar" style="${avatarStyle} cursor: pointer;" data-userid="${item.fromUser ? item.fromUser.id : ''}">
            ${!avatar ? initials : ''}
          </div>
          <div class="notification-content">
            <div class="notification-text">${icon} ${item.text}</div>
            <div class="notification-date">${formatDate(item.timestamp)}</div>
          </div>
        `;

        const avatarDiv = itemDiv.querySelector('.notification-avatar');
        if (avatarDiv && item.fromUser) {
          avatarDiv.addEventListener('click', (e) => {
            e.stopPropagation();
            this.onOpenProfile(item.fromUser.id);
          });
        }

        if (item.postId) {
          itemDiv.style.cursor = 'pointer';
          itemDiv.addEventListener('click', () => {
            if (!item.read) {
              markNotificationRead(item.id);
              this.renderNotifications(container);
            }
            const modal = new PostModal(item.postId, () => {}, this.onOpenProfile);
            document.body.appendChild(modal.render());
          });
        } else if (item.fromUser) {
          itemDiv.addEventListener('click', () => {
            if (!item.read) {
              markNotificationRead(item.id);
              this.renderNotifications(container);
            }
            this.onOpenProfile(item.fromUser.id);
          });
        }
      }

      list.appendChild(itemDiv);
    });

    container.innerHTML = '';
    container.appendChild(list);
  }
}