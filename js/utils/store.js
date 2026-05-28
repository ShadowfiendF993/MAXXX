let users = [];
let localUsers = [];
let posts = [];
let comments = {};
let likes = {};
let currentUser = null;
let currentView = 'feed';
let selectedUserId = null;
let followers = {};
let following = {};
let listeners = [];
let likeDetails = {};

const STORAGE_KEYS = {
  USERS: 'blogic_users',
  LOCAL_USERS: 'blogic_localUsers',
  POSTS: 'blogic_posts',
  COMMENTS: 'blogic_comments',
  LIKES: 'blogic_likes',
  LIKE_DETAILS: 'blogic_likeDetails',
  FOLLOWERS: 'blogic_followers',
  FOLLOWING: 'blogic_following',
  CURRENT_USER: 'blogic_currentUser'
};

function saveToLocalStorage() {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.LOCAL_USERS, JSON.stringify(localUsers));
  localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
  localStorage.setItem(STORAGE_KEYS.LIKE_DETAILS, JSON.stringify(likeDetails));
  localStorage.setItem(STORAGE_KEYS.FOLLOWERS, JSON.stringify(followers));
  localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify(following));
  if (currentUser) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({ id: currentUser.id, isLocal: currentUser.isLocal }));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

export function loadFromLocalStorage() {
  const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (storedUsers) users = JSON.parse(storedUsers);
  const storedLocalUsers = localStorage.getItem(STORAGE_KEYS.LOCAL_USERS);
  if (storedLocalUsers) localUsers = JSON.parse(storedLocalUsers);
  const storedPosts = localStorage.getItem(STORAGE_KEYS.POSTS);
  if (storedPosts) posts = JSON.parse(storedPosts);
  const storedComments = localStorage.getItem(STORAGE_KEYS.COMMENTS);
  if (storedComments) comments = JSON.parse(storedComments);
  const storedLikes = localStorage.getItem(STORAGE_KEYS.LIKES);
  if (storedLikes) likes = JSON.parse(storedLikes);
  const storedLikeDetails = localStorage.getItem(STORAGE_KEYS.LIKE_DETAILS);
  if (storedLikeDetails) likeDetails = JSON.parse(storedLikeDetails);
  const storedFollowers = localStorage.getItem(STORAGE_KEYS.FOLLOWERS);
  if (storedFollowers) followers = JSON.parse(storedFollowers);
  const storedFollowing = localStorage.getItem(STORAGE_KEYS.FOLLOWING);
  if (storedFollowing) following = JSON.parse(storedFollowing);
  const storedCurrentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  if (storedCurrentUser) {
    const { id, isLocal } = JSON.parse(storedCurrentUser);
    if (isLocal) currentUser = localUsers.find(u => u.id === id);
    else currentUser = users.find(u => u.id === id);
  }
  notify();
}

export function subscribe(listener) {
  listeners.push(listener);
  return () => { listeners = listeners.filter(l => l !== listener); };
}

function notify() {
  listeners.forEach(fn => fn());
  saveToLocalStorage();
}

export function getUsers() { return [...users, ...localUsers]; }
export function setUsers(data) { 
  users = data;
  notify();
}
export function getLocalUsers() { return localUsers; }

export function registerUser(username, email, password, fullName, avatar = null, bio = '', phone = '', city = '', showPhone = true, showEmail = true, showCity = true) {
  const existing = getUsers().find(u => u.username === username || u.email === email);
  if (existing) throw new Error('Пользователь с таким именем или email уже существует');
  const newUser = {
    id: Date.now(),
    username,
    email,
    name: fullName || username,
    password,
    isPrivate: false,
    isLocal: true,
    address: { city: city || 'Не указан' },
    avatar: avatar || null,
    bio: bio || '',
    phone: phone || '',
    city: city || '',
    showPhone: showPhone,
    showEmail: showEmail,
    showCity: showCity,
    showFollowers: true,
    showFollowing: true
  };
  localUsers.push(newUser);
  if (!followers[newUser.id]) followers[newUser.id] = [];
  if (!following[newUser.id]) following[newUser.id] = [];
  notify();
  return newUser;
}

export function loginUser(login, password) {
  const allUsers = getUsers();
  const user = allUsers.find(u => 
    (u.username === login || u.email === login) && u.password === password
  );
  if (!user) throw new Error('Неверный логин или пароль');
  setCurrentUser(user);
  return user;
}

export function logoutUser() {
  setCurrentUser(null);
  setCurrentView('feed');
}

export function getCurrentUser() { return currentUser; }
export function setCurrentUser(user) { currentUser = user; notify(); }

export function togglePrivacy() {
  if (currentUser && currentUser.isLocal) {
    currentUser.isPrivate = !currentUser.isPrivate;
    const index = localUsers.findIndex(u => u.id === currentUser.id);
    if (index !== -1) localUsers[index].isPrivate = currentUser.isPrivate;
    notify();
  }
}

export function updateUserProfile(userId, updates) {
  const index = localUsers.findIndex(u => u.id === userId);
  if (index !== -1) {
    localUsers[index] = { ...localUsers[index], ...updates };
    const apiIndex = users.findIndex(u => u.id === userId);
    if (apiIndex !== -1) users[apiIndex] = { ...users[apiIndex], ...updates };
    if (currentUser && currentUser.id === userId) setCurrentUser(localUsers[index]);
    notify();
    return true;
  }
  return false;
}

export function followUser(followerId, targetId) {
  if (!followers[targetId]) followers[targetId] = [];
  if (!followers[targetId].includes(followerId)) {
    followers[targetId].push(followerId);
    if (!following[followerId]) following[followerId] = [];
    if (!following[followerId].includes(targetId)) {
      following[followerId].push(targetId);
    }
    notify();
  }
}

export function unfollowUser(followerId, targetId) {
  if (followers[targetId]) {
    followers[targetId] = followers[targetId].filter(id => id !== followerId);
    if (following[followerId]) {
      following[followerId] = following[followerId].filter(id => id !== targetId);
    }
    notify();
  }
}

export function isFollowing(followerId, targetId) {
  return followers[targetId] ? followers[targetId].includes(followerId) : false;
}

export function getFollowers(targetId) {
  const followerIds = followers[targetId] || [];
  const allUsers = getUsers();
  return followerIds.map(id => allUsers.find(u => u.id === id)).filter(u => u);
}

export function getFollowing(targetId) {
  const followingIds = following[targetId] || [];
  const allUsers = getUsers();
  return followingIds.map(id => allUsers.find(u => u.id === id)).filter(u => u);
}

export function getFollowersCount(targetId) {
  return (followers[targetId] || []).length;
}

export function getFollowingCount(targetId) {
  return (following[targetId] || []).length;
}

export function canViewFollowers(targetUser, viewer) {
  if (!targetUser) return false;
  if (targetUser.isLocal && targetUser.showFollowers === false) {
    if (!viewer || viewer.id !== targetUser.id) return false;
  }
  return true;
}

export function canViewFollowing(targetUser, viewer) {
  if (!targetUser) return false;
  if (targetUser.isLocal && targetUser.showFollowing === false) {
    if (!viewer || viewer.id !== targetUser.id) return false;
  }
  return true;
}

export function getPostsForUser(viewer, targetUserId = null) {
  let filtered = [...posts];
  if (targetUserId) {
    const allUsers = getUsers();
    const targetUser = allUsers.find(u => u.id === targetUserId);
    if (targetUser && targetUser.isPrivate) {
      if (!viewer || (viewer.id !== targetUserId && !isFollowing(viewer.id, targetUserId))) {
        return [];
      }
    }
    filtered = filtered.filter(p => p.userId === targetUserId);
  } else {
    const allUsers = getUsers();
    filtered = filtered.filter(post => {
      const author = allUsers.find(u => u.id === post.userId);
      if (!author) return false;
      if (author.isPrivate && (!viewer || (viewer.id !== author.id && !isFollowing(viewer.id, author.id)))) {
        return false;
      }
      return true;
    });
  }
  return filtered;
}

export function getVisiblePosts() {
  return getPostsForUser(currentUser);
}

export function getPosts() { return posts; }

export function addPost(post) {
  const exists = posts.some(p => p.id === post.id);
  if (!exists) {
    posts = [post, ...posts];
    notify();
  }
  return !exists;
}

export function getComments(postId) { return comments[postId] || []; }

export function addComment(postId, commentText, authorName, authorAvatar = null, authorId = null) {
  if (!currentUser) return false;
  const newComment = { 
    id: Date.now(), 
    postId, 
    text: commentText, 
    author: authorName, 
    authorId: authorId || currentUser.id,
    authorAvatar: authorAvatar || currentUser.avatar,
    date: new Date().toISOString() 
  };
  if (!comments[postId]) comments[postId] = [];
  comments[postId] = [...comments[postId], newComment];
  notify();
  return true;
}

export function getLikes(postId) {
  const allLikes = likes[postId] || { count: 0, likedByCurrent: false };
  if (currentUser) {
    const hasLiked = likeDetails[postId] ? likeDetails[postId].some(l => l.userId === currentUser.id) : false;
    return { count: allLikes.count, likedByCurrent: hasLiked };
  }
  return { count: allLikes.count, likedByCurrent: false };
}

export function getLikeDetails(postId) {
  return likeDetails[postId] || [];
}

export function toggleLike(postId) {
  if (!currentUser) return false;
  
  if (!likeDetails[postId]) likeDetails[postId] = [];
  
  const hasLiked = likeDetails[postId].some(l => l.userId === currentUser.id);
  
  if (hasLiked) {
    likeDetails[postId] = likeDetails[postId].filter(l => l.userId !== currentUser.id);
    if (!likes[postId]) likes[postId] = { count: 0 };
    likes[postId].count = Math.max(0, (likes[postId].count || 0) - 1);
  } else {
    likeDetails[postId].push({
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      timestamp: new Date().toISOString()
    });
    if (!likes[postId]) likes[postId] = { count: 0 };
    likes[postId].count = (likes[postId].count || 0) + 1;
  }
  
  notify();
  return true;
}

export function getCurrentView() { return currentView; }
export function setCurrentView(view, userId = null) { currentView = view; selectedUserId = userId; notify(); }
export function getSelectedUserId() { return selectedUserId; }

export function initSeedPosts() {
  const allUsers = getUsers();
  if (allUsers.length === 0) return;
  
  const existingPostsCount = posts.length;
  if (existingPostsCount > 0) return;
  
  const sampleTexts = [
    "🔥 Только что вышел React 19! Новые хуки и улучшенная производительность. Кто уже пробовал? Делитесь впечатлениями! #react #javascript",
    "💡 Совет для начинающих: не учите всё сразу. Лучше выберите один язык и погрузитесь в него глубоко. Python, JavaScript или Java? Что выбираете вы?",
    "📱 Заметили, что TypeScript стал стандартом в крупных проектах? 80% компаний перешли на TS в этом году. Пора учить! #typescript #coding",
    "🚀 GitHub Copilot теперь бесплатен для студентов и opensource-разработчиков! Отличная новость для всего сообщества. #github #ai",
    "🐍 Python 3.13 вышел с новыми возможностями: улучшенная производительность и новые типы данных. Кто обновился? #python",
    "🎨 Как вам новый дизайн Tailwind CSS 4? Упростили синтаксис и добавили новые утилиты. Уже используете в проектах? #tailwindcss",
    "💻 Фронтенд в 2025: какие технологии будут в топе? Next.js, Vue, Svelte? Проголосуйте в комментариях! #webdev",
    "📚 Бесплатный курс по JavaScript от современных разработчиков. Ссылка в описании профиля! Не упустите возможность. #javascript #education",
    "⚡ Оптимизация React-приложений: 10 советов, которые увеличат скорость в 2 раза. Сохраняйте себе! #reactjs #optimization",
    "🛠️ 15 VS Code расширений, которые ускорят вашу разработку. Мой топ: Prettier, ESLint, GitLens. А ваши любимые? #vscode"
  ];
  
  const seedPosts = [];
  for (let i = 0; i < Math.min(10, sampleTexts.length); i++) {
    const user = allUsers[i % allUsers.length];
    if (!user) continue;
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 14));
    const hours = Math.floor(Math.random() * 24);
    const minutes = Math.floor(Math.random() * 60);
    date.setHours(hours, minutes, 0, 0);
    seedPosts.push({ 
      id: 1000 + i, 
      userId: user.id, 
      text: sampleTexts[i % sampleTexts.length], 
      date: date.toISOString(), 
      image: null 
    });
  }
  
  if (seedPosts.length > 0) {
    posts = [...posts, ...seedPosts];
    seedPosts.forEach(post => { 
      if (!likes[post.id]) likes[post.id] = { count: 0 };
      if (!likeDetails[post.id]) likeDetails[post.id] = [];
    });
    notify();
  }
}