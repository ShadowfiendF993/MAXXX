export class Footer {
  render() {
    const footer = document.createElement('footer');
    footer.className = 'main-footer';
    footer.innerHTML = `
      <div class="container footer-container">
        <p>Месензер максс © 2025 — крутая социальная сеть. Вдохновлено теплом и контролем.</p>
      </div>
    `;
    return footer;
  }
}