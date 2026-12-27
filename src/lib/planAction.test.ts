import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planAction } from './planAction.ts';
import type { Plan, SubscriptionStatus } from './types';

const plan = (slug: string, name: string, price: number) => ({ slug, name, price }) as Plan;
const free = plan('free', 'Free', 0);
const pro = plan('pro-mensual', 'Pro', 30000);
const business = plan('business', 'Business', 50000);
const plans = [free, pro, business];

const on = (slug: string | null, cancelled = false) =>
  ({
    subscribed: true,
    plan_slug: slug,
    cancelled,
    ends_at: cancelled ? '2027-01-27T03:00:00.000000Z' : null,
  }) as SubscriptionStatus;

test('sin suscripción (o sin poder leerla) se puede contratar', () => {
  assert.deepEqual(planAction(pro, plans, null), { kind: 'buy', label: 'Suscribirme a Pro' });
  assert.equal(planAction(free, plans, { subscribed: false } as SubscriptionStatus).kind, 'buy');
});

test('el plan vigente se marca como actual', () => {
  assert.equal(planAction(pro, plans, on('pro-mensual')).kind, 'current');
});

test('de Free se puede subir, incluso si Free está cancelado', () => {
  assert.deepEqual(planAction(pro, plans, on('free')), { kind: 'buy', label: 'Cambiar a Pro' });
  assert.equal(planAction(pro, plans, on('free', true)).kind, 'buy');
});

test('entre planes de paga se puede cambiar', () => {
  assert.equal(planAction(business, plans, on('pro-mensual')).kind, 'buy');
  assert.equal(planAction(pro, plans, on('business')).kind, 'buy');
});

test('de paga a Free pide cancelar primero', () => {
  const action = planAction(free, plans, on('pro-mensual'));
  assert.equal(action.kind, 'link');
  assert.match((action as { note: string }).note, /cancela tu plan Pro/);
});

test('con un plan de paga cancelado: reanudar, y Free cuando termine', () => {
  const same = planAction(pro, plans, on('pro-mensual', true));
  assert.equal(same.kind, 'link');
  assert.match((same as { note: string }).note, /26 de enero de 2027/); // hora de México, no UTC
  assert.equal(planAction(business, plans, on('pro-mensual', true)).kind, 'link');
  assert.equal(planAction(free, plans, on('pro-mensual', true)).kind, 'unavailable');
});

test('un plan desconocido no bloquea: decide el API', () => {
  assert.equal(planAction(pro, plans, on(null)).kind, 'buy');
});
