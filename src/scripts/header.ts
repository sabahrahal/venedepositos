export {};

const dialog = document.querySelector<HTMLDialogElement>('#mobile-menu')!;
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let closeTimer = 0;
const finishClose = () => {
  if (dialog.open) dialog.close();
};
const close = () => {
  if (!dialog.open || dialog.classList.contains('is-closing')) return;
  dialog.classList.remove('is-open');
  dialog.classList.add('is-closing');
  if (reducedMotion.matches) finishClose();
  else closeTimer = window.setTimeout(finishClose, 240);
};
toggle.addEventListener('click', () => {
  window.clearTimeout(closeTimer);
  dialog.showModal();
  toggle.setAttribute('aria-expanded', 'true');
  document.body.classList.add('menu-open');
  requestAnimationFrame(() => dialog.classList.add('is-open'));
});
dialog.querySelector('.close-menu')!.addEventListener('click', close);
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});
dialog.addEventListener('close', () => {
  window.clearTimeout(closeTimer);
  dialog.classList.remove('is-open', 'is-closing');
  document.body.classList.remove('menu-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.focus();
});
window.matchMedia('(min-width: 1101px)').addEventListener('change', (event) => {
  if (event.matches && dialog.open) close();
});
document.querySelectorAll<HTMLElement>('.has-submenu').forEach((item) => {
  const button = item.querySelector('button')!;
  let openedByHover = false;
  const setOpen = (open: boolean) => {
    item.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => {
    setOpen(openedByHover || !item.classList.contains('is-open'));
    openedByHover = false;
  });
  item.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') {
      openedByHover = !item.classList.contains('is-open');
      setOpen(true);
    }
  });
  item.addEventListener('pointerleave', () => {
    if (!item.contains(document.activeElement)) setOpen(false);
  });
  item.addEventListener('focusout', (e) => {
    if (!item.contains(e.relatedTarget as Node)) setOpen(false);
  });
  item.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!item.contains(e.target as Node)) setOpen(false);
  });
});
