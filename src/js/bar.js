// Нижняя кнопка на телефоне: появляется после рассказа, прячется у тарифов и в конце
const bar = document.querySelector('.bar');
if (bar) {
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => visible[e.isIntersecting ? 'add' : 'delete'](e.target));
    bar.classList.toggle('on', !visible.size);
  });
  document.querySelectorAll('.hero,.run,#kak,.route,.plans,.end,.foot,.doc-h,.page-h,.hint').forEach((x) => observer.observe(x));
}
