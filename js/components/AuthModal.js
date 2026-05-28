import { registerUser, loginUser } from '../utils/store.js';

export class AuthModal {
  constructor(onSuccess) {
    this.onSuccess = onSuccess;
    this.element = null;
  }

  validateUsername(username) {
    if (!username || username.trim() === '') return false;
    const regex = /^[a-zA-Zа-яА-ЯёЁ\s]+$/;
    return regex.test(username.trim());
  }

  validateNickname(nickname) {
    if (!nickname || nickname.trim() === '') return false;
    const regex = /^[a-zA-Z0-9_]+$/;
    return regex.test(nickname.trim()) && nickname.trim().length >= 3 && nickname.trim().length <= 20;
  }

  validateEmail(email) {
    if (!email || email.trim() === '') return false;
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const isValid = regex.test(email.trim());
    
    if (!isValid) return false;
    
    const domain = email.split('@')[1];
    if (!domain) return false;
    
    const domainParts = domain.split('.');
    const lastPart = domainParts[domainParts.length - 1];
    
    if (lastPart.length < 2 || lastPart.length > 6) return false;
    
    if (!/[a-zA-Z]/.test(lastPart)) return false;
    
    return true;
  }

  validatePassword(password) {
    if (!password) return false;
    const minLength = 6;
    const hasLetter = /[a-zA-Zа-яА-Я]/.test(password);
    const hasNumber = /\d/.test(password);
    return password.length >= minLength && hasLetter && hasNumber;
  }

  render() {
    const modal = document.createElement('div');
    modal.className = 'modal auth-modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
      <div class="modal-content">
        <span class="modal-close">&times;</span>
        <div class="auth-tabs">
          <button class="auth-tab active" data-tab="login">Вход</button>
          <button class="auth-tab" data-tab="register">Регистрация</button>
        </div>
        <div id="authFormContainer"></div>
      </div>
    `;

    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => modal.remove());

    const tabs = modal.querySelectorAll('.auth-tab');
    const container = modal.querySelector('#authFormContainer');

    const showLogin = () => {
      container.innerHTML = `
        <div class="form-group">
          <label>Логин или Email</label>
          <input type="text" id="loginInput" placeholder="username or email">
          <div class="error-message" id="loginError" style="display:none"></div>
        </div>
        <div class="form-group">
          <label>Пароль</label>
          <input type="password" id="passwordInput" placeholder="••••••">
          <div class="error-message" id="passwordError" style="display:none"></div>
        </div>
        <div class="error-message" id="authError" style="display:none"></div>
        <button id="submitAuth" class="btn-primary">Войти</button>
      `;
      const submitBtn = container.querySelector('#submitAuth');
      const errorDiv = container.querySelector('#authError');
      submitBtn.addEventListener('click', async () => {
        const login = container.querySelector('#loginInput').value;
        const password = container.querySelector('#passwordInput').value;
        try {
          const user = loginUser(login, password);
          modal.remove();
          if (this.onSuccess) this.onSuccess(user);
        } catch (err) {
          errorDiv.textContent = err.message;
          errorDiv.style.display = 'block';
        }
      });
    };

    const showRegister = () => {
      container.innerHTML = `
        <div class="form-group">
          <label>Имя</label>
          <input type="text" id="regName" placeholder="Иван Петров">
          <div class="error-message" id="nameError" style="display:none"></div>
        </div>
        <div class="form-group">
          <label>Имя пользователя</label>
          <input type="text" id="regUsername" placeholder="username_123">
          <div class="error-message" id="usernameError" style="display:none"></div>
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="regEmail" placeholder="example@mail.com">
          <div class="error-message" id="emailError" style="display:none"></div>
        </div>
        <div class="form-group">
          <label>Пароль</label>
          <input type="password" id="regPassword" placeholder="••••••">
          <div class="error-message" id="passwordError" style="display:none"></div>
        </div>
        <div class="error-message" id="authError" style="display:none"></div>
        <button id="submitAuth" class="btn-primary">Зарегистрироваться</button>
      `;
      
      const nameInput = container.querySelector('#regName');
      const usernameInput = container.querySelector('#regUsername');
      const emailInput = container.querySelector('#regEmail');
      const passwordInput = container.querySelector('#regPassword');
      const nameError = container.querySelector('#nameError');
      const usernameError = container.querySelector('#usernameError');
      const emailError = container.querySelector('#emailError');
      const passwordError = container.querySelector('#passwordError');
      const submitBtn = container.querySelector('#submitAuth');
      const errorDiv = container.querySelector('#authError');

      const clearErrors = () => {
        nameError.style.display = 'none';
        usernameError.style.display = 'none';
        emailError.style.display = 'none';
        passwordError.style.display = 'none';
        errorDiv.style.display = 'none';
        nameInput.classList.remove('error');
        usernameInput.classList.remove('error');
        emailInput.classList.remove('error');
        passwordInput.classList.remove('error');
      };

      const showError = (element, errorElement, message) => {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        element.classList.add('error');
      };

      submitBtn.addEventListener('click', () => {
        clearErrors();
        
        const name = nameInput.value;
        const username = usernameInput.value;
        const email = emailInput.value;
        const password = passwordInput.value;
        
        let isValid = true;
        
        if (name.trim() !== '' && !this.validateUsername(name)) {
          showError(nameInput, nameError, 'Имя должно содержать только буквы и пробелы');
          isValid = false;
        }
        
        if (!this.validateNickname(username)) {
          let msg = 'Имя пользователя должно содержать 3-20 символов, буквы, цифры, _';
          showError(usernameInput, usernameError, msg);
          isValid = false;
        }
        
        if (!this.validateEmail(email)) {
          showError(emailInput, emailError, 'Введите корректный email адрес (например: user@mail.com, name@domain.ru)');
          isValid = false;
        }
        
        if (!this.validatePassword(password)) {
          showError(passwordInput, passwordError, 'Пароль должен содержать минимум 6 символов, буквы и цифры');
          isValid = false;
        }
        
        if (!isValid) return;
        
        try {
          const newUser = registerUser(username, email, password, name || username);
          loginUser(username, password);
          modal.remove();
          if (this.onSuccess) this.onSuccess(newUser);
        } catch (err) {
          errorDiv.textContent = err.message;
          errorDiv.style.display = 'block';
        }
      });
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        if (tab.dataset.tab === 'login') showLogin();
        else showRegister();
      });
    });
    showLogin();
    return modal;
  }
}