import { afterEach, expect, it, vi } from 'vitest';
import './war-date-picker.js';

const loads = vi.hoisted(() => ({ count: 0 }));

vi.mock('./time-wheel.js', () => {
  loads.count += 1;
  throw new Error('offline');
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

it('stays a working list when the wheel does not load', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = document.createElement('war-date-picker');
  Object.assign(el, {
    mode: 'time',
    hourCycle: 'h23',
    timePresentation: 'wheel',
  });
  document.body.append(el);
  await el.updateComplete;
  el.open = true;
  await vi.waitFor(() => expect(warn).toHaveBeenCalled(), { timeout: 10_000 });
  for (let at = 0; at < 3; at++) {
    el.requestUpdate();
    await el.updateComplete;
    await new Promise(requestAnimationFrame);
  }
  expect(loads.count).toBe(1);
  expect(warn).toHaveBeenCalledTimes(1);
  const column = el.shadowRoot!.querySelector('.column')!;
  expect(column.hasAttribute('data-wheel')).toBe(false);
  column.querySelectorAll('button')[9]!.click();
  expect(el.value).toBe('09:00');
});
