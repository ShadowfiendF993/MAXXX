import { fetchUsers } from './data/api.js';
import { setUsers, setCurrentView, getCurrentView, getSelectedUserId, initSeedPosts, subscribe, getCurrentUser, loadFromLocalStorage, getPosts, getUsers, getLocalUsers } from './data/store.js';
import { Feed } from './pages/Feed.js';
import { Profile } from './pages/Profile.js';
import { Header } from './components/Header.js';
import { Footer } from './components/Footer.js';
import { SearchUsers } from './pages/SearchUsers.js';
import { Notifications } from './pages/Notifications.js';
import { MobileFilter } from './components/MobileFilter.js';

let currentFeed = null;
let currentProfile = null;
let currentSearch = null;
let currentNotifications = null;
let headerComponent = null;
let mobileFilter = null;
const mainContainer = document.getElementById('main-content');
const fabBtn = document.getElementById('fabAddPost');
const postModal = document.getElementById('postModal');
const modalClose = document.querySelector('.modal-close');
const mobileMenu = document.getElementById('mobileMenu');
const closeMobileMenu = document.getElementById('closeMobileMenu');
const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
let isInitialized = false;

async function init() {
  showLoading(true);
  try {
    loadFromLocalStorage();

    const usersFromApi = await fetchUsers();

    const existingUsers = getUsers();
    if (existingUsers.length === 0) {
      setUsers(usersFromApi);
    } else {
      const localUsersList = getLocalUsers();
      const uniqueIds = new Set(usersFromApi.map(u => u.id));
      const mergedUsers = [...usersFromApi];
      localUsersList.forEach(localUser => {
        if (!uniqueIds.has(localUser.id)) {
          mergedUsers.push(localUser);
          uniqueIds.add(localUser.id);
        }
      });
      setUsers(mergedUsers);
    }

    const currentPosts = getPosts();
    if (!currentPosts || currentPosts.length === 0) {
      initSeedPosts();
    }

    renderHeaderAndFooter();
    setupMobileFilter();
    renderCurrentView();
    setupEventListeners();

    window.addEventListener('auth-change', () => {
      if (headerComponent) headerComponent.update();
      renderCurrentView();
    });

    isInitialized = true;
  } catch (error) {
    console.error('Init error:', error);
    mainContainer.innerHTML = `<div class="error-message" style="text-align:center">Ошибка загрузки данных: ${error.message}</div>`;
  } finally {
    showLoading(false);
  }
}

function renderHeaderAndFooter() {
  const oldHeader = document.querySelector('.main-header');
  if (oldHeader) oldHeader.remove();
  headerComponent = new Header(() => {
    if (mobileFilter) mobileFilter.toggle();
  }, () => window.dispatchEvent(new Event('auth-change')), navigateTo);
  const headerElement = headerComponent.render();
  document.getElementById('app').insertBefore(headerElement, document.getElementById('app').firstChild);

  const oldFooter = document.querySelector('.main-footer');
  if (oldFooter) oldFooter.remove();
  const footer = new Footer();
  const footerElement = footer.render();
  document.getElementById('app').appendChild(footerElement);
}

function setupMobileFilter() {
  const menuContent = document.querySelector('.mobile-menu-content');
  if (menuContent && !mobileFilter) {
    mobileFilter = new MobileFilter(
      (searchTerm, sortOrder) => {
        if (currentFeed) {
          currentFeed.updateFiltersFromMobile(searchTerm, sortOrder);
        }
      },
      mobileMenu,
      closeMobileMenu,
      mobileMenuOverlay
    );
    mobileFilter.render(menuContent);

    closeMobileMenu.addEventListener('click', () => {
      mobileFilter.close();
    });

    mobileMenuOverlay.addEventListener('click', () => {
      mobileFilter.close();
    });
  }
}

function renderCurrentView() {
  const view = getCurrentView();
  if (view === 'feed') {
    if (currentFeed) {
      currentFeed.destroy();
    }
    currentFeed = new Feed(openProfile);
    mainContainer.innerHTML = '';
    currentFeed.render(mainContainer);
    currentProfile = null;
    currentSearch = null;
    currentNotifications = null;
  } else if (view === 'profile') {
    if (!currentProfile) currentProfile = new Profile(goBackToFeed, openProfile);
    currentProfile.render(mainContainer);
    currentSearch = null;
    currentNotifications = null;
  } else if (view === 'search') {
    if (!currentSearch) {
      currentSearch = new SearchUsers(() => {
        setCurrentView('feed');
        renderCurrentView();
      }, openProfile);
    }
    currentSearch.render(mainContainer);
    currentNotifications = null;
  } else if (view === 'notifications') {
    if (!currentNotifications) {
      currentNotifications = new Notifications(goBackToFeed, openProfile);
    }
    currentNotifications.render(mainContainer);
    currentProfile = null;
    currentSearch = null;
  }
}

function openProfile(userId) {
  setCurrentView('profile', userId);
  renderCurrentView();
}

function goBackToFeed() {
  setCurrentView('feed');
  renderCurrentView();
}

function navigateTo(view, userId = null) {
  if (view === 'profile' && userId) {
    setCurrentView('profile', userId);
  } else {
    setCurrentView(view);
  }
  renderCurrentView();
}

function handleNewPost(post) {
  postModal.style.display = 'none';
}

function setupEventListeners() {
  fabBtn.addEventListener('click', () => {
    if (!getCurrentUser()) {
      return;
    }
    openPostModal();
  });
  modalClose.addEventListener('click', () => postModal.style.display = 'none');
  window.addEventListener('click', (e) => { if (e.target === postModal) postModal.style.display = 'none'; });
}

function openPostModal() {
  import('./components/PostForm.js').then(module => {
    const PostForm = module.PostForm;
    const modalContent = document.getElementById('modalPostForm');
    modalContent.innerHTML = '';
    const form = new PostForm(handleNewPost);
    modalContent.appendChild(form.render());
    postModal.style.display = 'flex';
  });
}

function showLoading(show) { if (show) mainContainer.innerHTML = '<div class="spinner"></div>'; }

subscribe(() => {
  if (isInitialized) {
    if (getCurrentView() === 'profile' && currentProfile) currentProfile.render(mainContainer);
    else if (getCurrentView() === 'feed' && currentFeed) currentFeed.renderFeed();
    if (headerComponent) headerComponent.update();
  }
});

init();