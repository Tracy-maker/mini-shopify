// @ts-check
/** A small progressive-enhancement controller. All original Shopify links work without JavaScript. */
class YixPetJourney extends HTMLElement {
  /** @type {'all'|'dog'|'cat'} */
  companion = 'all';
  /** @type {'everyday'|'play'|'rest'|'walk'} */
  purpose = 'everyday';
  /** @type {AbortController | null} */
  controller = null;
  /** @type {IntersectionObserver | null} */
  observer = null;

  connectedCallback() {
    this.controller?.abort();
    this.controller = new AbortController();
    this.querySelectorAll('[data-yix-controls]').forEach(el => el.removeAttribute('hidden'));
    this.addEventListener('click', this.choose, { signal: this.controller.signal });
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) { entry.target.setAttribute('data-yix-entered', 'true'); this.observer?.unobserve(entry.target); }
        }
      }, { threshold: 0.2 });
      this.querySelectorAll('[data-yix-chapter]').forEach(el => this.observer?.observe(el));
    }
    this.sync();
  }
  disconnectedCallback() {
    this.controller?.abort();
    this.observer?.disconnect();
  }
  /** @param {MouseEvent} event */
  choose = event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button[data-yix-select],button[data-yix-purpose]');
    if (!(button instanceof HTMLButtonElement)) return;
    const pet = button.dataset.yixSelect;
    const routine = button.dataset.yixPurpose;
    if (pet === 'dog' || pet === 'cat' || pet === 'all') this.companion = pet;
    if (routine === 'everyday' || routine === 'play' || routine === 'rest' || routine === 'walk') this.purpose = routine;
    this.sync();
  };
  /** @param {string} query */
  search(query) {
    if (!query) return this.dataset.catalogUrl || '/collections/all';
    const params = new URLSearchParams({ type: 'product', q: query });
    return (this.dataset.searchUrl || '/search') + '?' + params;
  }
  sync() {
    const pet = this.companion;
    const routine = this.purpose;
    this.querySelectorAll('button[data-yix-select]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-yix-select') === pet)));
    this.querySelectorAll('button[data-yix-purpose]').forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute('data-yix-purpose') === routine)));
    const image = this.querySelector('[data-yix-hero]');
    if (image instanceof HTMLImageElement) {
      const next = pet === 'dog' ? this.dataset.dogImage : pet === 'cat' ? this.dataset.catImage : this.dataset.allImage;
      if (next && image.getAttribute('src') !== next) {
        image.src = next;
        image.alt = pet === 'dog' ? 'Concept portrait of a dog on a cream linen bed' : pet === 'cat' ? 'Concept portrait of a cat on a woven blanket' : 'Lifestyle concept of a dog and a cat resting together';
        image.classList.remove('yix-image-change');
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(() => image.classList.add('yix-image-change'));
      }
    }
    this.querySelector('[data-yix-visual]')?.setAttribute('data-companion', pet);
    const hero = this.querySelector('[data-yix-hero-link]');
    if (hero instanceof HTMLAnchorElement) hero.href = this.search(pet === 'all' ? '' : pet);
    const labels = { everyday: 'Everyday essentials', play: 'Play & enrichment', rest: 'Rest & comfort', walk: 'Walk & adventure' };
    const words = { everyday: '', play: 'toy', rest: 'bed', walk: 'leash' };
    const summary = this.querySelector('[data-yix-summary]');
    if (summary) summary.textContent = labels[routine] + ' · ' + (pet === 'all' ? 'All pets' : pet === 'dog' ? 'Dogs' : 'Cats');
    const result = this.querySelector('[data-yix-result]');
    if (result instanceof HTMLAnchorElement) result.href = this.search([pet === 'all' ? '' : pet, words[routine]].filter(Boolean).join(' '));
  }
}
if (!customElements.get('yix-pet-journey')) customElements.define('yix-pet-journey', YixPetJourney);
