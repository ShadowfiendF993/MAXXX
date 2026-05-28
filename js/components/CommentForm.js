export class CommentForm {
  constructor(onSubmit) {
    this.onSubmit = onSubmit;
    this.element = null;
  }

  render() {
    const form = document.createElement('div');
    form.className = 'comment-form-container';
    form.innerHTML = `
      <div class="form-group">
        <textarea id="commentText" rows="2" placeholder="Напишите комментарий..."></textarea>
        <div class="error-message" id="commentError" style="display:none;">Комментарий не может быть пустым</div>
      </div>
      <button id="submitCommentBtn" class="btn-primary" disabled>Отправить</button>
    `;
    const textarea = form.querySelector('#commentText');
    const errorDiv = form.querySelector('#commentError');
    const submitBtn = form.querySelector('#submitCommentBtn');

    const validate = () => {
      const isValid = textarea.value.trim().length > 0;
      if (!isValid) {
        errorDiv.style.display = 'block';
        textarea.classList.add('error');
      } else {
        errorDiv.style.display = 'none';
        textarea.classList.remove('error');
      }
      submitBtn.disabled = !isValid;
      return isValid;
    };

    textarea.addEventListener('input', validate);
    textarea.addEventListener('blur', validate);

    submitBtn.addEventListener('click', () => {
      if (validate()) {
        this.onSubmit(textarea.value.trim());
        textarea.value = '';
        validate();
      }
    });
    this.element = form;
    return form;
  }
}