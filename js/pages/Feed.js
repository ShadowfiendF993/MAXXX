import { getVisiblePosts, getUsers, subscribe } from '../data/store.js';
import { Post } from '../components/Post.js';
import { FilterSort } from '../components/FilterSort.js';

export class Feed {
  constructor(onOpenProfile) {
    this.onOpenProfile = onOpenProfile;
    this.filterSort = null;
    this.element = null;
    this.postsContainer = null;
    this.unsubscribe = null;
    this.isRendering = false;
    this.currentSearchTerm = '';
    this.currentSortOrder = 'newest';
  }

  render(container) {
    if (!this.element) {
      this.element = document.createElement('div');
      this.element.className = 'feed-view';
    }
    this.element.innerHTML = '';
    
    if (this.filterSort) {
      this.filterSort.destroy();
    }
    
    this.filterSort = new FilterSort((searchTerm, sortOrder) => {
      this.currentSearchTerm = searchTerm;
      this.currentSortOrder = sortOrder;
      this.renderFeed();
    });
    const filterContainer = document.createElement('div');
    this.filterSort.render(filterContainer);
    this.element.appendChild(filterContainer);
    
    this.postsContainer = document.createElement('div');
    this.element.appendChild(this.postsContainer);
    container.appendChild(this.element);
    
    if (this.unsubscribe) {
      this.unsubscribe();
    }
    this.unsubscribe = subscribe(() => this.renderFeed());
    
    this.renderFeed();
    return this.element;
  }

  updateFiltersFromMobile(searchTerm, sortOrder) {
    this.currentSearchTerm = searchTerm;
    this.currentSortOrder = sortOrder;
    if (this.filterSort) {
      this.filterSort.updateFromExternal(searchTerm, sortOrder);
    }
    this.renderFeed();
  }

  renderFeed() {
    if (this.isRendering) return;
    this.isRendering = true;
    
    if (!this.postsContainer) {
      this.isRendering = false;
      return;
    }
    const users = getUsers();
    let posts = getVisiblePosts();
    
    if (this.currentSearchTerm) {
      posts = posts.filter(post => {
        const author = users.find(u => u.id === post.userId);
        const authorName = author ? author.name.toLowerCase() : '';
        const authorUsername = author ? author.username.toLowerCase() : '';
        return post.text.toLowerCase().includes(this.currentSearchTerm) || 
               authorName.includes(this.currentSearchTerm) || 
               authorUsername.includes(this.currentSearchTerm);
      });
    }
    
    if (this.currentSortOrder === 'newest') {
      posts.sort((a,b) => new Date(b.date) - new Date(a.date));
    } else {
      posts.sort((a,b) => new Date(a.date) - new Date(b.date));
    }
    
    if (posts.length === 0) {
      this.postsContainer.innerHTML = '<div style="text-align:center; padding:40px;">Постов не найдено</div>';
      this.isRendering = false;
      return;
    }
    
    this.postsContainer.innerHTML = '';
    posts.forEach(post => {
      const postComp = new Post(post, this.onOpenProfile, () => {});
      this.postsContainer.appendChild(postComp.render());
    });
    this.isRendering = false;
  }
  
  destroy() {
    if (this.filterSort) {
      this.filterSort.destroy();
    }
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }
}