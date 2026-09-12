export {};

document.querySelectorAll<HTMLButtonElement>('[data-faq-filter]').forEach((button) =>
  button.addEventListener('click', () => {
    document
      .querySelectorAll('[data-faq-filter]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    document
      .querySelectorAll<HTMLElement>('.faq-item')
      .forEach(
        (item) =>
          (item.hidden =
            button.dataset.faqFilter !== 'Todas' &&
            item.dataset.category !== button.dataset.faqFilter),
      );
  }),
);
