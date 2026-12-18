// Portable navigation and contact-form preview, with no Framer runtime.
document.querySelectorAll('nav[data-framer-name="Phone"]').forEach(nav => {
  const toggle = nav.querySelector('[data-framer-name="Icon"]');
  if (!toggle) return;
  function setOpen(open) {
    nav.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('menu-open')));
  toggle.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click(); }
  });
  nav.addEventListener('keydown', e => { if (e.key === 'Escape') { setOpen(false); toggle.focus(); } });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
});
document.querySelectorAll('[data-preview-form]').forEach(form => form.addEventListener('submit', event => event.preventDefault()));
