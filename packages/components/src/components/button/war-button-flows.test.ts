import { afterEach, expect, test } from 'vitest';
import { clickWarButtonAndAwaitIdle } from './button-testing.js';
import { buttonIconCount, hasButtonIcon } from './button-icons.js';
import { WarButton } from './war-button.js';

afterEach(() => document.body.replaceChildren());

test('A13-F06 loading flow: busy, re-click blocked, idle, focus kept', async () => {
  const button = new WarButton();
  button.textContent = 'Save';
  button.autoLoading = true;
  button.onActivate = () => new Promise((resolve) => setTimeout(resolve, 60));
  document.body.append(button);
  const flow = await clickWarButtonAndAwaitIdle(button);
  expect(flow.busy).toBe(true);
  expect(flow.reactivationBlocked).toBe(true);
  expect(flow.idle).toBe(true);
});

test('A11-F12 lazy icon: space is reserved, then the icon appears once', async () => {
  let calls = 0;
  const button = new WarButton();
  button.textContent = 'Open';
  button.icon = 'lazy-folder';
  button.iconLoader = () => {
    calls += 1;
    return Promise.resolve('M3 7h18v12H3z');
  };
  document.body.append(button);
  await button.updateComplete;
  const icon = () => button.shadowRoot?.querySelector('[part=icon]');
  expect(icon()?.hasAttribute('data-icon-pending')).toBe(true);
  await new Promise((resolve) => setTimeout(resolve, 10));
  await button.updateComplete;
  expect(icon()?.hasAttribute('data-icon-pending')).toBe(false);
  expect(icon()?.querySelector('path')).not.toBeNull();
  expect(hasButtonIcon('lazy-folder')).toBe(true);
  expect(buttonIconCount()).toBeGreaterThan(5);
  expect(calls).toBe(1);
});

test('A11-F12 failing loader emits one icon-error and leaves the space', async () => {
  const button = new WarButton();
  button.icon = 'never-loads';
  button.iconLoader = () => Promise.reject(new Error('offline'));
  const errors: string[] = [];
  button.addEventListener('war-icon-error', (event) =>
    errors.push((event as CustomEvent<{ name: string }>).detail.name),
  );
  document.body.append(button);
  await button.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 10));
  await button.updateComplete;
  expect(errors).toEqual(['never-loads']);
  expect(
    button.shadowRoot
      ?.querySelector('[part=icon]')
      ?.hasAttribute('data-icon-pending'),
  ).toBe(true);
});
