import assert from 'node:assert/strict';
import test from 'node:test';
import { addDevice, applyPayment, daysLeft, empty, removeDevice } from '../src/subscription.js';

const now = Date.UTC(2027, 0, 1);
const pay = (state, id, term = '1', plan = 'full') => applyPayment(state, { id, plan, term }, now);

test('повтор уведомления не продлевает подписку', () => {
  const once = pay(empty(), 'T-001');
  const twice = pay(once, 'T-001');
  assert.equal(daysLeft(once, now), 30);
  assert.equal(twice.until, once.until);
  assert.deepEqual(twice.payments, ['T-001']);
});

test('новый платёж прибавляет дни к оставшимся', () => {
  assert.equal(daysLeft(pay(pay(empty(), 'T-001'), 'T-002', '3'), now), 120);
});

test('после перерыва срок считается с сегодняшнего дня', () => {
  const old = { ...empty(), until: now - 5 * 86400000, payments: ['T-001'] };
  assert.equal(daysLeft(old, now), 0);
  assert.equal(daysLeft(pay(old, 'T-002'), now), 30);
});

test('неизвестный тариф или срок отклоняется', () => {
  assert.equal(pay(empty(), 'T-001', '7').until, null);
  assert.equal(pay(empty(), 'T-001', '1', 'gold').until, null);
});

test('устройств не больше трёх, место освобождается', () => {
  let s = empty();
  for (const n of ['a', 'b', 'c', 'd']) s = addDevice(s, n, 3);
  assert.deepEqual(s.devices, ['a', 'b', 'c']);
  assert.deepEqual(removeDevice(s, 1).devices, ['a', 'c']);
  assert.equal(removeDevice(s, 9), s);
});
