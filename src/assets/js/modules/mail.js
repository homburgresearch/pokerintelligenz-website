// E-Mail-Adresse im Impressum: steht im Quelltext nur in Teilen und wird erst hier lesbar.
// Ohne JavaScript bleibt „name [at] anbieter“ stehen.
export function initMail() {
  for (const slot of document.querySelectorAll('[data-mail]')) {
    const address = slot.dataset.mail.split('|').join('@');
    const link = document.createElement('a');
    link.href = `mailto:${address}`;
    link.textContent = address;
    slot.replaceChildren(link);
  }
}
