// Столбик разделов: раскатывается, когда уходит шапка; отмечает раздел и долю прочитанного
const rail = document.querySelector('.rail');
const spy = (links, mark) => {
  const parts = links.map((a) => [a, document.getElementById(a.hash.slice(1))]).filter(([, el]) => el);
  let queued = false;
  const read = () => {
    queued = false;
    const line = innerHeight * 0.38; // строка, на которую обычно смотрят
    let now = null;
    parts.forEach(([a, el]) => {
      if (el.getBoundingClientRect().top <= line) now = [a, el];
    });
    parts.forEach(([a]) =>
      now && a === now[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
    );
    mark?.(now, line);
  };
  const ask = () => {
    if (!queued) requestAnimationFrame(read);
    queued = true;
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  read();
};

if (rail) {
  const wide = matchMedia('(min-width:1240px)');
  const button = rail.querySelector('.rl-b');
  const label = button.querySelector('b');
  const hero = document.querySelector('.hero');
  const header = document.querySelector('.top');
  const cells = [...rail.querySelector('.rl-c').children];
  const taken = +hero.dataset.taken;
  rail.querySelectorAll('rect').forEach((r, i) => r.classList.toggle(i < taken ? 't' : 'nx', i <= taken));

  const open = (yes) => {
    let n = 0;
    cells.forEach((c) => c.offsetHeight && c.style.setProperty('--i', n++));
    rail.classList.toggle('open', yes);
    button.setAttribute('aria-expanded', yes);
  };
  const place = () => {
    const past = scrollY > Math.min(160, hero.offsetHeight / 4);
    if (past === rail.classList.contains('on')) return;
    rail.classList.toggle('on', past);
    header.classList.toggle('away', past);
    open(past && wide.matches);
  };

  spy([...rail.querySelectorAll('.rl-s')], (now, line) => {
    place();
    label.textContent = now ? now[0].textContent : 'Меню';
    if (!now) return;
    const box = now[1].getBoundingClientRect();
    now[0].lastElementChild.style.transform = `scaleX(${Math.min(1, (line - box.top) / box.height).toFixed(3)})`;
  });
  wide.addEventListener('change', () => open(wide.matches && rail.classList.contains('on')));
  button.addEventListener('click', () => open(!rail.classList.contains('open')));
  document.addEventListener('click', (e) => {
    if (!wide.matches && (!rail.contains(e.target) || e.target.closest('.rl-c a'))) open(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || wide.matches || !rail.classList.contains('open')) return;
    open(false);
    button.focus();
  });
} else {
  const toc = [...document.querySelectorAll('.doc-b aside a')];
  const read = document.querySelector('.shelf [aria-current] i'); // доля прочитанного в списке статей справа
  const prose = document.querySelector('.prose');
  const progress = () => {
    const box = prose.getBoundingClientRect();
    const done = (innerHeight - box.top) / box.height;
    read.style.transform = `scaleX(${Math.min(1, Math.max(0, done)).toFixed(3)})`;
  };
  if (toc.length) spy(toc, read && progress);
}
