// Схема с выключателем: линии от файлов идут на устройство или в хранилище
const board = document.querySelector('.board');
if (board) {
  const NS = 'http://www.w3.org/2000/svg';
  const MOVE = 700; // мс на перевод линий
  const DEMO = 900; // мс до первого включения, когда блок показался
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const flip = document.querySelector('.flip');
  const fall = board.querySelector('.fall');
  const svg = board.querySelector('.wires');
  const [direct, via] = board.querySelectorAll('.out');
  const hint = direct.querySelector('p');
  const wires = [...board.querySelectorAll('.apps li')].map((app) => {
    const pair = ['w', 'f'].map((name) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('class', name);
      path.setAttribute('pathLength', 100);
      svg.append(path);
      return path;
    });
    return { app, pair, far: app.dataset.via === '1', share: 0 };
  });
  let on = false;
  let frame = 0;

  const draw = () => {
    const box = svg.getBoundingClientRect();
    const mid = (el, k = 0.5) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height * k - box.top;
    };
    wires.forEach(({ app, pair, share }, i) => {
      const spread = (i - 2.5) * 5; // линии входят рядом, а не в одну точку
      const from = mid(app);
      const to = mid(direct) + (mid(via) - mid(direct)) * share + spread;
      const w = box.width;
      const d = `M0 ${from.toFixed(1)}C${w * 0.55} ${from.toFixed(1)} ${w * 0.45} ${to.toFixed(1)} ${w} ${to.toFixed(1)}`;
      pair.forEach((p) => p.setAttribute('d', d));
    });
  };
  const turn = (yes) => {
    on = yes;
    board.classList.toggle('on', on);
    flip.setAttribute('aria-checked', on);
    flip.lastElementChild.textContent = on ? 'Синхронизация включена' : 'Синхронизация выключена';
    hint.textContent = on ? hint.dataset.on : hint.dataset.off;
    if (!on) spare(false);
    cancelAnimationFrame(frame);
    const from = wires.map((x) => x.share);
    const start = performance.now();
    const step = (now) => {
      const t = calm ? 1 : Math.min(1, Math.max(0, now - start) / MOVE);
      const k = 1 - (1 - t) ** 4;
      wires.forEach((x, i) => (x.share = from[i] + ((on && x.far ? 1 : 0) - from[i]) * k));
      draw();
      if (t < 1) frame = requestAnimationFrame(step);
    };
    step(start);
  };
  const spare = (yes) => {
    board.dataset.city = yes ? 1 : 0;
    fall.setAttribute('aria-pressed', yes);
    fall.textContent = yes ? 'Вернуть обратно' : 'А если откажет?';
  };

  let demo = 0;
  flip.addEventListener('click', () => {
    clearTimeout(demo);
    turn(!on);
  });
  fall.addEventListener('click', () => spare(board.dataset.city === '0'));
  new ResizeObserver(draw).observe(board);
  turn(calm);
  let first = !calm;
  new IntersectionObserver(
    ([e]) => {
      board.classList.toggle('go', e.isIntersecting && !calm);
      if (!first || e.intersectionRatio < 0.5) return;
      first = false;
      demo = setTimeout(turn, DEMO, true);
    },
    { threshold: [0, 0.5] },
  ).observe(board);
}
