import { afterEach, expect, it } from 'vitest';
import './war-stepper.js';
import { createStepperState } from './stepper-state.js';
import { serverUrlRouter } from './stepper-model.js';

afterEach(() => document.body.replaceChildren());

const steps = [
  { id: 'cart' },
  { id: 'shipping' },
  { id: 'pay', optional: false },
];

it('A07-F11 headless state navigates, guards and completes', async () => {
  let ready = false;
  const seen: number[] = [];
  const state = createStepperState({
    steps,
    guards: { cart: () => ready },
    onChange: (index) => seen.push(index),
  });
  expect(await state.next()).toBe(false);
  expect(state.errors['cart']).toBeTruthy();
  expect(state.getStepProps('cart')['data-status']).toBe('error');
  ready = true;
  expect(await state.next()).toBe(true);
  expect(state.completed.has('cart')).toBe(true);
  expect(state.getStepProps('shipping')['aria-selected']).toBe(true);
  expect(state.getPanelProps('cart')['hidden']).toBe(true);
  expect(state.back()).toBe(true);
  expect(seen).toEqual([1, 0]);
});

it('A07-F11 linear mode blocks skipping ahead', async () => {
  const state = createStepperState({ steps, linear: true });
  expect(await state.goTo('pay')).toBe(false);
  state.complete('cart');
  state.complete('shipping');
  expect(await state.goTo('pay')).toBe(true);
});

it('A11-F21 the server URL decides the first rendered step', async () => {
  expect(
    serverUrlRouter('https://x.test/signup/billing', 'path', 'signup').read(),
  ).toBe('billing');
  const stepper = document.createElement('war-stepper');
  stepper.urlSync = 'path';
  stepper.urlParam = 'signup';
  stepper.serverUrl = '/signup/billing';
  stepper.steps = [
    { id: 'account', label: 'Account' },
    { id: 'billing', label: 'Billing' },
    { id: 'done', label: 'Done' },
  ];
  document.body.append(stepper);
  await stepper.updateComplete;
  expect(stepper.activeStep).toBe(1);
  expect(stepper.getState().id).toBe('billing');
});
