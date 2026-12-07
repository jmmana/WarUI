import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';
import { scrollLocks } from './backdrop-interaction.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('style');
});
const settle = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(300);
};
const click = (el: Element): void => {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
};

test('BACKD-A02-F01 click dismisses unless disabled and war-hide is cancelable', async () => {
  const el = await add({ open: '', 'dismiss-on-click': '' });
  await settle();
  el.addEventListener('war-hide', (e) => e.preventDefault(), { once: true });
  click(part(el, 'dim'));
  await settle();
  expect(el.state).toBe('open');
  click(part(el, 'dim'));
  await settle();
  expect(el.state).toBe('hidden');
  const plain = await add({ open: '' });
  await settle();
  click(part(plain, 'dim'));
  await settle();
  expect(plain.state).toBe('open');
});

test('BACKD-A02-F02 escape closes only the topmost and returns focus', async () => {
  const button = document.createElement('button');
  document.body.append(button);
  button.focus();
  const low = await add({ open: '', 'dismiss-on-escape': '' });
  const top = await add({ open: '', 'dismiss-on-escape': '' });
  await settle();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await settle();
  expect(top.state).toBe('hidden');
  expect(low.state).toBe('open');
  expect(document.activeElement).toBe(button);
});

test('BACKD-A02-F03/F06 pointer pass-through and passive mode', async () => {
  const el = await add({ open: '', pointer: 'pass' });
  expect(part(el, 'base').classList.contains('through')).toBe(true);
  const passive = await add({ open: '', passive: '', 'dismiss-on-click': '' });
  await settle();
  click(part(passive, 'dim'));
  await settle();
  expect(passive.state).toBe('open');
});

test('BACKD-A02-F04 scroll lock is counted and restored', async () => {
  const a = await add({ open: '', 'lock-scroll': '' });
  const b = await add({ open: '', 'lock-scroll': '' });
  await settle();
  expect(document.documentElement.style.overflow).toBe('hidden');
  expect(scrollLocks(document)).toBe(2);
  void a.hide();
  await settle();
  expect(document.documentElement.style.overflow).toBe('hidden');
  void b.hide();
  await settle();
  expect(document.documentElement.style.overflow).toBe('');
  expect(scrollLocks(document)).toBe(0);
});

test('BACKD-A02-F05 swipe dismisses past the threshold only', async () => {
  const el = await add({ open: '', swipe: 'down', 'swipe-threshold': '50' });
  await settle();
  const base = part(el, 'base');
  const ev = (type: string, y: number) =>
    base.dispatchEvent(
      Object.assign(new Event(type, { bubbles: true }), {
        clientX: 0,
        clientY: y,
      }),
    );
  ev('pointerdown', 0);
  ev('pointerup', 20);
  await settle();
  expect(el.state).toBe('open');
  ev('pointerdown', 0);
  ev('pointerup', 80);
  await settle();
  expect(el.state).toBe('hidden');
});

test('BACKD-A02-F07/F08 close button, alignment and content slot', async () => {
  const el = await add({
    open: '',
    'close-button': 'top-start',
    align: 'bottom',
  });
  await settle();
  expect(part(el, 'base').classList.contains('align-bottom')).toBe(true);
  click(part(el, 'close'));
  await settle();
  expect(el.state).toBe('hidden');
  const none = await add({ open: '', 'close-button': 'nowhere' });
  expect(none.shadowRoot!.querySelector('[part=close]')).toBeNull();
});

test('BACKD-A02-F10 hover dismissal cancels on re-enter', async () => {
  const el = await add({ open: '', 'hover-dismiss': '500' });
  await settle();
  const content = part(el, 'content');
  content.dispatchEvent(new Event('pointerout', { bubbles: true }));
  await vi.advanceTimersByTimeAsync(300);
  content.dispatchEvent(new Event('pointerover', { bubbles: true }));
  await vi.advanceTimersByTimeAsync(600);
  expect(el.state).toBe('open');
  content.dispatchEvent(new Event('pointerout', { bubbles: true }));
  await vi.advanceTimersByTimeAsync(800);
  expect(el.state).toBe('hidden');
});

test('BACKD-A02-F11 beforeDismiss hook can keep it open', async () => {
  const el = await add({ open: '', 'dismiss-on-click': '' });
  await settle();
  let ok = false;
  el.beforeDismiss = () => ok;
  const blocked = vi.fn();
  el.addEventListener('war-dismiss-blocked', blocked);
  click(part(el, 'dim'));
  await settle();
  expect(el.state).toBe('open');
  expect(blocked).toHaveBeenCalledTimes(1);
  ok = true;
  click(part(el, 'dim'));
  await settle();
  expect(el.state).toBe('hidden');
});

test('BACKD-A02-F12 propagation stop keeps clicks from the page', async () => {
  const seen = vi.fn();
  document.addEventListener('click', seen);
  const el = await add({ open: '', propagation: 'stop' });
  await settle();
  click(part(el, 'dim'));
  expect(seen).not.toHaveBeenCalled();
  el.setAttribute('propagation', 'pass');
  await el.updateComplete;
  click(part(el, 'dim'));
  expect(seen).toHaveBeenCalled();
  document.removeEventListener('click', seen);
});
