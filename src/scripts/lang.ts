// Recuerda el idioma elegido y conserva parámetros y sección al cambiarlo.
document.querySelectorAll<HTMLAnchorElement>('[data-lang-link]').forEach((a) => {
  a.addEventListener('click', () => {
    try {
      localStorage.setItem('pbb-lang', a.dataset.langLink ?? 'en');
    } catch {}
    a.href = a.pathname + location.search + location.hash;
  });
});
