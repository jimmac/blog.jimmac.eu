// Lightbox for .image-grid photos.
// Click an image to open it full size; arrows/Escape navigate or close.
(function () {
  const grids = document.querySelectorAll('.image-grid');
  if (!grids.length) return;

  const links = Array.from(document.querySelectorAll('.image-grid a'));
  // Full-size URL from the link when present, otherwise the image itself.
  const fullsize = links.length
    ? links.map((a) => a.href)
    : Array.from(document.querySelectorAll('.image-grid img')).map((i) => i.src);
  const images = Array.from(document.querySelectorAll('.image-grid img'));
  if (!images.length) return;

  let current = -1;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Photo viewer');
  const ICON_X = '<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M 5 11 L 11 5 M 5 5 L 11 11"/></svg>';
  const ICON_LEFT = '<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M 10 13 L 5 8 L 10 3"/></svg>';
  const ICON_RIGHT = '<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M 6 13 L 11.006 8 L 6 3"/></svg>';

  overlay.innerHTML = `
    <figure>
      <img alt="">
      <figcaption></figcaption>
    </figure>
    <button class="lightbox-close" aria-label="Close">${ICON_X}</button>
    <button class="lightbox-prev" aria-label="Previous photo">${ICON_LEFT}</button>
    <button class="lightbox-next" aria-label="Next photo">${ICON_RIGHT}</button>
  `;
  document.body.appendChild(overlay);

  const img = overlay.querySelector('img');
  const caption = overlay.querySelector('figcaption');

  // Keep the caption from widening the figure beyond the image:
  // cap its width to the rendered image width once it loads.
  img.addEventListener('load', () => {
    caption.style.maxWidth = img.offsetWidth + 'px';
  });

  function show(index) {
    current = (index + images.length) % images.length;
    const source = images[current];
    img.src = fullsize[current];
    img.alt = source.alt || '';
    caption.textContent = source.alt || '';
    caption.style.display = source.alt ? '' : 'none';
  }

  function open(index) {
    show(index);
    overlay.classList.add('open');
    document.body.classList.add('lightbox-open');
    overlay.querySelector('.lightbox-close').focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.classList.remove('lightbox-open');
    if (current >= 0) images[current].focus?.();
  }

  images.forEach((image, index) => {
    const anchor = image.closest('a');
    const trigger = anchor || image;
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      open(index);
    });
    if (!anchor) {
      image.setAttribute('tabindex', '0');
      image.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(index);
        }
      });
    }
  });

  overlay.querySelector('.lightbox-close').addEventListener('click', close);
  overlay.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
  overlay.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // Swipe navigation: left/right to navigate, down to close.
  let touchStart = null;
  overlay.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { touchStart = null; return; }
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  overlay.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    const dt = Date.now() - touchStart.t;
    touchStart = null;
    if (dt > 800) return;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (absX > 50 && absX > absY * 1.5) {
      show(current + (dx < 0 ? 1 : -1));
    } else if (dy > 60 && absY > absX * 1.5) {
      close();
    }
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
  });
})();
