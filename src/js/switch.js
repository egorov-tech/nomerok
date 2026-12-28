// Переключатели: срок тарифа и устройство. Без скрипта видны все устройства и цена за 3 месяца
const pick = (box, value) => {
  box.dataset.v = value;
  box.querySelectorAll('[data-sw]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sw === value));
  box.querySelectorAll('[data-p]').forEach((p) => (p.hidden = p.dataset.p !== value));
};

const device = () => {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Windows/.test(ua)) return 'win';
  return /Mac/.test(ua) ? 'mac' : 'ios';
};

document.querySelectorAll('.sw').forEach((box) => {
  box.addEventListener('click', (e) => {
    const button = e.target.closest('[data-sw]');
    if (!button) return;
    // Срок общий: выбрали в одном месте — сменился в карточке, тарифах, столбике, полосе и в конце
    const boxes = 'term' in box.dataset ? document.querySelectorAll('[data-term]') : [box];
    boxes.forEach((b) => pick(b, button.dataset.sw));
  });
  if (!box.classList.contains('dev')) return;
  box.classList.add('js');
  pick(box, device());
});
