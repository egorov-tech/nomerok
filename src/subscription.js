// Правила подписки без интерфейса. Одно состояние на кабинет, бота и Mini App
const DAY = 86400000;
export const DAYS = { 1: 30, 3: 90, 12: 365 };

export const empty = () => ({ plan: null, until: null, payments: [], devices: [], log: [] });

const note = (state, text) => ({ ...state, log: [text, ...state.log].slice(0, 6) });

/** Уведомление об оплате. Повтор с тем же номером срок не меняет. */
export function applyPayment(state, { id, plan, term }, now) {
  if (!DAYS[term] || !['standard', 'full'].includes(plan)) return note(state, 'Неизвестный тариф, уведомление отклонено');
  if (state.payments.includes(id)) return note(state, `Платёж ${id} уже учтён, срок не изменился`);
  const from = Math.max(now, state.until ?? 0);
  return note(
    { ...state, plan, until: from + DAYS[term] * DAY, payments: [...state.payments, id] },
    `Платёж ${id} принят, добавлено ${DAYS[term]} дней`,
  );
}

export function addDevice(state, name, limit) {
  if (state.devices.length >= limit) return note(state, `Уже подключено ${limit} из ${limit}, отключите одно`);
  return note({ ...state, devices: [...state.devices, name] }, `Подключено: ${name}`);
}

export function removeDevice(state, index) {
  const name = state.devices[index];
  if (name === undefined) return state;
  return note({ ...state, devices: state.devices.filter((_, i) => i !== index) }, `Отключено: ${name}`);
}

export const daysLeft = (state, now) => (state.until ? Math.max(0, Math.ceil((state.until - now) / DAY)) : 0);
