// A visual hint only. Native anchor clicks remain the sole selection mechanism.
export function attachMenuPreview(menu: HTMLElement) {
  const layer = document.createElement('span');
  layer.className = 'menu-preview';
  layer.setAttribute('aria-hidden', 'true');
  menu.prepend(layer);

  let row: HTMLElement | null = null;
  let press: { id: number; x: number; y: number; start: HTMLElement; dragged: boolean } | null = null;
  let suppressClick = false;

  function show(next: HTMLElement | null) {
    if (row === next) return;
    const glide = row !== null;
    row?.removeAttribute('data-preview');
    row = next;
    if (!row) {
      layer.classList.remove('visible');
      return;
    }
    const { offsetTop, offsetHeight } = row;
    row.setAttribute('data-preview', '');
    layer.classList.toggle('moving', glide);
    layer.style.height = offsetHeight + 'px';
    layer.style.transform = `translate3d(0,${offsetTop}px,0)`;
    layer.classList.add('visible');
  }

  // Touch pointers can be implicitly captured by the first link.
  function hit(event: PointerEvent) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const link = target?.closest<HTMLElement>('[data-section-link]');
    return link && menu.contains(link) ? link : null;
  }

  function reset() {
    if (press) suppressClick = true;
    press = null;
    show(null);
  }

  menu.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const start = hit(event);
    show(start);
    if (start && event.pointerType !== 'mouse') {
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, start, dragged: false };
    }
  }, { passive: true });

  function track(event: PointerEvent) {
    if (!event.isPrimary) return;
    if (press?.id === event.pointerId) {
      const next = hit(event);
      if (next !== press.start || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) {
        press.dragged = true;
      }
      show(next);
    } else if (!press && event.pointerType === 'mouse') {
      show(hit(event));
    }
  }
  menu.addEventListener('pointermove', track, { passive: true });
  menu.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    track(event);
    suppressClick = press.dragged;
    press = null;
    show(null);
  }, { passive: true });
  menu.addEventListener('pointerleave', event => { if (event.isPrimary) reset(); });
  menu.addEventListener('pointercancel', event => { if (event.isPrimary) reset(); });

  // Block only a compatibility click following a drag, never a keyboard click.
  menu.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    suppressClick = false;
    if (!(event.target instanceof Element && event.target.closest('[data-section-link]'))) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  return reset;
}
