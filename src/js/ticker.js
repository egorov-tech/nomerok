// Бегущая строка: стоит, пока её не видно; кнопка ставит на паузу
const run = document.querySelector('.run');
if (run) {
  const pause = run.querySelector('.run-b');
  new IntersectionObserver(([e]) => run.classList.toggle('go', e.isIntersecting)).observe(run);
  // без анимации строку листают вручную, значит до неё нужно дойти с клавиатуры
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) run.tabIndex = 0;
  pause.classList.add('js');
  pause.addEventListener('click', () => pause.setAttribute('aria-pressed', run.classList.toggle('stop')));
}
