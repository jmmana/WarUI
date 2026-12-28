import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, { mode: 'date', lang: 'en-US', ...props });
  const button = document.createElement('button');
  button.textContent = 'Pick a date';
  document.body.append(button, el);
  await el.updateComplete;
  return { el, button };
}

async function cycle(el: WarDateTimePicker) {
  el.show();
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelector('[data-day]')).toBeTruthy(),
  );
  const day = el.shadowRoot!.querySelector<HTMLElement>(
    '[data-cell][tabindex="0"]',
  )!;
  day.focus();
  day.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  await vi.waitFor(() => expect(el.open).toBe(false));
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATE-A16-F11 focus return', () => {
  test('restoreFocus="opener" goes back to the app button that opened it', async () => {
    const { el, button } = await mount({ restoreFocus: 'opener' });
    button.focus();
    await cycle(el);
    await vi.waitFor(() => expect(document.activeElement).toBe(button));
  });

  test('by default focus goes to the calendar button, as before', async () => {
    const { el, button } = await mount({});
    button.focus();
    await cycle(el);
    await vi.waitFor(() =>
      expect(el.shadowRoot!.activeElement?.getAttribute('part')).toBe(
        'trigger',
      ),
    );
  });
});

describe('DATE-A16-F15 focus ring', () => {
  test('focusVisibleOnly=false is reflected for the pointer ring', async () => {
    const { el } = await mount({ display: 'inline' });
    expect(el.hasAttribute('focus-visible-only')).toBe(false);
    el.focusVisibleOnly = false;
    await el.updateComplete;
    expect(el.getAttribute('focus-visible-only')).toBe('false');
  });
});
