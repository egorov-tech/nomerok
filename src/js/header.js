// Шапка: вниз — уезжает, вверх — возвращается. Вверху страницы прозрачная
const top = document.querySelector('.top');
const menu = top.querySelector('.menu');
const root = document.documentElement;
const HIDE_AFTER = 6; // px вниз
const SHOW_AFTER = 14; // px вверх: случайный сдвиг пальца шапку не вызывает
let last = Math.max(0, scrollY);
let turn = last; // откуда началось движение в текущую сторону
let down = true;

const set = (away, solid) => {
  top.classList.toggle('away', away);
  top.classList.toggle('solid', solid);
  root.classList.toggle('head-on', solid && !away);
};

const rail = document.querySelector('.rail'); // на главной шапку сменяет столбик разделов (rail.js)

const onScroll = () => {
  const y = Math.max(0, scrollY); // оттяжка страницы в Safari даёт отрицательные значения
  if (y === last) return;
  if (y > last !== down) {
    down = !down;
    turn = last;
  }
  last = y;
  if (y < 8) set(false, false);
  else if (menu.open) return;
  else if (down && y - turn > HIDE_AFTER) set(true, true);
  else if (!down && turn - y > SHOW_AFTER) set(false, true);
};

top.classList.add('js');
if (!rail) {
  if (last > 8) set(false, true);
  addEventListener('scroll', onScroll, { passive: true });
}

document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) menu.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});

menu.querySelector('nav').addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.open = false;
});
document.addEventListener('focusin', (event) => {
  if (!menu.contains(event.target)) menu.open = false;
});
matchMedia('(max-width: 1000px)').addEventListener('change', () => { menu.open = false; });
