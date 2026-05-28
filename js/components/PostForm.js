import { getCurrentUser, addPost } from '../utils/store.js';

export class PostForm {
  constructor(onPostCreated) {
    this.onPostCreated = onPostCreated;
    this.element = null;
    this.isSubmitting = false;
  }

  render() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      const div = document.createElement('div');
      div.innerHTML = '<p>Необходимо авторизоваться для создания поста</p>';
      return div;
    }

    const form = document.createElement('div');
    form.className = 'post-form-card';
    form.innerHTML = `
      <h3>Создать пост</h3>
      <div class="form-group">
        <label>Автор: ${currentUser.name}</label>
      </div>
      <div class="form-group">
        <label>Текст поста (макс. 280 символов)</label>
        <textarea id="postText" maxlength="280" placeholder="Что нового?"></textarea>
        <div class="char-counter" id="charCounter">0/280</div>
        <div class="error-message" id="postTextError" style="display:none;">Поле не может быть пустым</div>
      </div>
      <div class="form-group">
        <label>Фото (необязательно)</label>
        <div class="file-upload-wrapper">
          <button type="button" id="attachPhotoBtn" class="attach-photo-btn">
            <i class="fas fa-camera"></i> Прикрепить фото
          </button>
          <input type="file" id="postImage" accept="image/jpeg,image/png,image/gif" style="display: none;">
        </div>
        <div id="imagePreview"></div>
      </div>
      <button id="submitPostBtn" class="btn-primary" disabled>Опубликовать</button>
    `;

    const textarea = form.querySelector('#postText');
    const counter = form.querySelector('#charCounter');
    const errorDiv = form.querySelector('#postTextError');
    const submitBtn = form.querySelector('#submitPostBtn');
    const imageInput = form.querySelector('#postImage');
    const attachBtn = form.querySelector('#attachPhotoBtn');
    const preview = form.querySelector('#imagePreview');

    attachBtn.addEventListener('click', () => {
      imageInput.click();
    });

    let hasAttemptedSubmit = false;

    const validate = () => {
      const text = textarea.value;
      const isValid = text.trim().length > 0 && text.length <= 280;
      if (hasAttemptedSubmit || text.length > 0) {
        errorDiv.style.display = (text.trim().length === 0) ? 'block' : 'none';
        textarea.classList.toggle('error', !isValid && (hasAttemptedSubmit || text.length > 0));
      } else {
        errorDiv.style.display = 'none';
        textarea.classList.remove('error');
      }
      submitBtn.disabled = !isValid || this.isSubmitting;
      return isValid;
    };

    const updateCounter = () => {
      const len = textarea.value.length;
      counter.textContent = `${len}/280`;
      counter.classList.toggle('error', len > 280);
      validate();
    };

    textarea.addEventListener('input', updateCounter);
    textarea.addEventListener('blur', () => {
      if (textarea.value.trim().length === 0) {
        hasAttemptedSubmit = true;
        validate();
      }
    });
    updateCounter();

    imageInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          preview.innerHTML = `<img src="${ev.target.result}" style="max-width:100%; max-height:200px; margin-top:8px; border-radius:8px;">`;
          attachBtn.textContent = 'Изменить фото';
          attachBtn.innerHTML = '<i class="fas fa-exchange-alt"></i> Изменить фото';
        };
        reader.readAsDataURL(file);
      } else {
        preview.innerHTML = '';
        attachBtn.textContent = 'Прикрепить фото';
        attachBtn.innerHTML = '<i class="fas fa-camera"></i> Прикрепить фото';
      }
    });

    const handleSubmit = () => {
      if (this.isSubmitting) return;
      
      hasAttemptedSubmit = true;
      
      if (!validate()) return;
      
      this.isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Публикация...';
      
      const imageFile = imageInput.files[0];
      if (imageFile) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const newPost = {
            id: Date.now(),
            userId: currentUser.id,
            text: textarea.value.trim(),
            date: new Date().toISOString(),
            image: ev.target.result
          };
          const added = addPost(newPost);
          if (added) {
            if (this.onPostCreated) {
              this.onPostCreated(newPost);
            }
            textarea.value = '';
            imageInput.value = '';
            preview.innerHTML = '';
            attachBtn.textContent = 'Прикрепить фото';
            attachBtn.innerHTML = '<i class="fas fa-camera"></i> Прикрепить фото';
            hasAttemptedSubmit = false;
            updateCounter();
            errorDiv.style.display = 'none';
            textarea.classList.remove('error');
          }
          this.isSubmitting = false;
          submitBtn.disabled = !validate();
          submitBtn.textContent = 'Опубликовать';
        };
        reader.readAsDataURL(imageFile);
      } else {
        const newPost = {
          id: Date.now(),
          userId: currentUser.id,
          text: textarea.value.trim(),
          date: new Date().toISOString(),
          image: null
        };
        const added = addPost(newPost);
        if (added) {
          if (this.onPostCreated) {
            this.onPostCreated(newPost);
          }
          textarea.value = '';
          hasAttemptedSubmit = false;
          updateCounter();
          errorDiv.style.display = 'none';
          textarea.classList.remove('error');
        }
        this.isSubmitting = false;
        submitBtn.disabled = !validate();
        submitBtn.textContent = 'Опубликовать';
      }
    };

    submitBtn.addEventListener('click', handleSubmit);

    this.element = form;
    return form;
  }
}