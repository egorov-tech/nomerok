// Сцена «Сто мест»: загружается после страницы, когда браузер свободен. Не вышло — остаётся картинка
const hero = document.querySelector('.hero');
const still = location.hash === '#still';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (hero && window.WebGL2RenderingContext && !navigator.connection?.saveData && (!calm || still)) {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const start = () =>
    import(window.HERO)
      .then((m) => m.start(hero))
      .then(() => hero.classList.add('live'))
      .catch(() => {});
  const arm = () => setTimeout(() => idle(start, { timeout: 1500 }), location.hash ? 0 : 900);
  if (document.readyState === 'complete') arm();
  else addEventListener('load', arm);
}
