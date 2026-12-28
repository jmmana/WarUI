import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount() {
  document.body.innerHTML =
    '<main><p id="before">Text</p><div id="live" role="status"></div></main><nav></nav>';
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    label: 'Departure',
    modalPopup: true,
    defaultValue: '2024-05-15',
  });
  document.querySelector('main')!.append(el);
  await el.updateComplete;
  return el;
}

const inert = (selector: string) =>
  document.querySelector(selector)!.hasAttribute('inert');
const named = (el: WarDateTimePicker) =>
  el
    .shadowRoot!.querySelector('[part=popup]')!
    .getAttribute('aria-labelledby')!
    .split(' ')
    .map((id) => el.shadowRoot!.getElementById(id)!.textContent.trim());

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATE-A16-F03 and F10 modal popup', () => {
  test('the dialog is named by its title and the month heading', async () => {
    const el = await mount();
    el.show();
    await vi.waitFor(() =>
      expect(named(el)).toEqual(['Departure', 'May 2024']),
    );
    el.shadowRoot!.querySelector<HTMLElement>('[part=next]')!.click();
    await vi.waitFor(() =>
      expect(named(el)).toEqual(['Departure', 'June 2024']),
    );
  });

  test('the page is inert while open, live regions excepted, and given back', async () => {
    const el = await mount();
    el.show();
    await vi.waitFor(() => expect(inert('#before')).toBe(true));
    expect([inert('nav'), inert('#live'), el.hasAttribute('inert')]).toEqual([
      true,
      false,
      false,
    ]);
    el.close();
    await vi.waitFor(() => expect(inert('#before')).toBe(false));
    expect(inert('nav')).toBe(false);
  });

  test('removing an open picker gives the page back', async () => {
    const el = await mount();
    el.show();
    await vi.waitFor(() => expect(inert('nav')).toBe(true));
    el.remove();
    expect(inert('nav')).toBe(false);
  });
});

describe('DATE-A16-F24 dialog language', () => {
  const lang = async (page: string, locale: string | undefined) => {
    const el = await mount();
    el.removeAttribute('lang');
    el.parentElement!.setAttribute('lang', page);
    el.locale = locale;
    await el.updateComplete;
    return el.shadowRoot!.querySelector('[part=popup]')!.getAttribute('lang');
  };

  test('is set only when the locale differs from the page', async () => {
    expect(await lang('en', 'es-ES')).toBe('es-ES');
    expect(await lang('es', 'es-ES')).toBeNull();
    expect(await lang('en', undefined)).toBeNull();
  });
});

describe('a modal popup without a calendar', () => {
  test('has no month heading, and every name it points at has text', async () => {
    const el = await mount();
    el.mode = 'time';
    el.defaultValue = '10:30';
    await el.updateComplete;
    el.show();
    await vi.waitFor(() =>
      expect(el.shadowRoot!.querySelector('[part=popup]')).not.toBeNull(),
    );
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[data-month-heading]')).toBeNull();
    expect(named(el).every((text) => text !== '')).toBe(true);
    el.close();
  });
});
