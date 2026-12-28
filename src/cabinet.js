// Тестовая подписка: состояние хранится в этом браузере, наружу ничего не уходит
import { addDevice, applyPayment, daysLeft, empty, removeDevice } from './subscription.js';

const KEY = 'wardex-demo';
const NAMES = ['Телефон', 'Ноутбук', 'Телевизор'];
const PLANS = { standard: 'Стандартный', full: 'Полный' };
const data = JSON.parse(document.getElementById('demo-data').textContent);
const $ = (name) => document.querySelectorAll(`[data-${name}]`);
const text = (name, value) => $(name).forEach((el) => (el.textContent = value));

const load = () => {
  try {
    return { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty();
  }
};
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // хранилище закрыто: демо работает до перезагрузки
  }
};

const query = new URLSearchParams(location.search);
let state = load();
let choice = { plan: query.get('plan') || state.plan || 'full', term: query.get('term') || '3' };
if (!Object.hasOwn(PLANS, choice.plan)) choice.plan = 'full';
if (!['1', '3', '12'].includes(choice.term)) choice.term = '3';

const days = (n) => `${n} ${{ one: 'день', few: 'дня' }[new Intl.PluralRules('ru').select(n)] ?? 'дней'}`;
const format = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric' });
// без «г.» в конце: дата стоит и внутри предложения
const date = (ms) => format.format(ms).replace(/\s*г\.$/, '').replace(' ', '\u00a0');

function draw() {
  const active = state.payments.length > 0;
  const left = days(daysLeft(state, Date.now()));
  document.body.classList.toggle('active', active);
  text('plan', active ? PLANS[state.plan] : 'Подписки нет');
  text('left', active ? left : '0 дней');
  text('until', active ? date(state.until) : 'после тестовой оплаты');
  text('traffic', `${data.traffic[active ? state.plan : choice.plan]} ГБ в месяц`);
  text('limit', `${data.traffic[choice.plan]} ГБ в месяц`);
  text('total', `Итого ${data.prices[choice.plan][choice.term].toLocaleString('ru-RU')} ₽`);
  text('count', `${state.devices.length} из ${data.devices}`);
  text('bot-text', active ? `Подписка «${PLANS[state.plan]}» работает до ${date(state.until)}. Осталось ${left}.` : 'Подписки пока нет. Выберите тариф и проведите тестовую оплату.');
  $('needs').forEach((el) => (el.disabled = !active));
  const full = state.devices.length >= data.devices;
  $('add').forEach((button) => {
    button.disabled = !active || full;
    button.textContent = full ? 'Все устройства подключены' : 'Подключить устройство';
  });
  $('devices').forEach((list) =>
    list.replaceChildren(
      ...Array.from({ length: data.devices }, (_, i) => {
        const li = document.createElement('li');
        const name = state.devices[i];
        li.append(name ?? 'Свободно');
        if (name === undefined) li.className = 'free';
        else {
          const off = document.createElement('button');
          off.type = 'button';
          off.textContent = 'Отключить';
          off.setAttribute('aria-label', `Отключить: ${name}`);
          off.onclick = () => {
            change(removeDevice(state, i));
            document.querySelector('[data-add]').focus();
          };
          li.append(off);
        }
        return li;
      }),
    ),
  );
  $('log').forEach((list) =>
    list.replaceChildren(
      ...(state.log.length ? state.log : ['Пока пусто']).map((line) => Object.assign(document.createElement('li'), { textContent: line })),
    ),
  );
  $('choose').forEach((b) => b.setAttribute('aria-pressed', choice[b.dataset.choose] === b.value));
}

function change(next) {
  state = next;
  save();
  draw();
}

$('choose').forEach((b) =>
  b.addEventListener('click', () => {
    choice[b.dataset.choose] = b.value;
    draw();
  }),
);
$('pay').forEach((b) =>
  b.addEventListener('click', () => {
    const id = `T-${String(state.payments.length + 1).padStart(3, '0')}`;
    change(applyPayment(state, { id, ...choice }, Date.now()));
  }),
);
$('repeat').forEach((b) =>
  b.addEventListener('click', () => change(applyPayment(state, { id: state.payments.at(-1), plan: state.plan, term: '3' }, Date.now()))),
);
$('add').forEach((b) =>
  b.addEventListener('click', () => change(addDevice(state, NAMES.find((n) => !state.devices.includes(n)) ?? NAMES[0], data.devices))),
);
$('reset').forEach((b) => b.addEventListener('click', () => change(empty())));
draw();
