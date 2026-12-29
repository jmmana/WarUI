/** DATE-A14: which direction the picker takes (F01, F02, F03, F11, F17). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { getLocaleDirection } from './features/direction.js';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('dir');
});

async function create(props: Record<string, unknown> = {}, attributes: Record<string, string> = {}) {
  const el = new WarDateTimePicker();
  Object.assign(el, { mode: 'date', defaultValue: '2024-03-15', ...props });
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const listen = (el: WarDateTimePicker) => {
  const seen: unknown[] = [];
  el.addEventListener('war-direction-change', (event) => seen.push((event as CustomEvent).detail));
  return seen;
};

describe('the direction of a locale', () => {
  it('follows the script, not a list of languages', () => {
    for (const tag of ['ar', 'ar-SA', 'he-IL', 'fa-IR', 'ur-PK', 'az-Arab', 'dv-MV']) expect(getLocaleDirection(tag), tag).toBe('rtl');
    for (const tag of ['en-GB', 'ar-Latn', 'az-Latn', 'ja-JP']) expect(getLocaleDirection(tag), tag).toBe('ltr');
  });

  it('leaves a missing or malformed tag to the document', () => {
    expect(getLocaleDirection(undefined)).toBeUndefined();
    expect(getLocaleDirection('not a tag')).toBeUndefined();
  });

  it('lays an unknown script out left to right and warns', () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(getLocaleDirection('qaa')).toBe('ltr');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
    setDevMode(false);
  });
});

describe('directionSource="locale"', () => {
  it('lays the picker out as it reports it', async () => {
    const el = await create({ directionSource: 'locale', locale: 'fa-IR' });
    expect(el.getResolvedDirection()).toBe('rtl');
    expect(el.style.direction).toBe('rtl');
    el.locale = 'ar-Latn';
    await el.updateComplete;
    expect(el.getResolvedDirection()).toBe('ltr');
    expect(el.style.direction).toBe('ltr');
  });

  it('gives way to an explicit dir', async () => {
    const el = await create({ directionSource: 'locale', locale: 'ar-EG' }, { dir: 'ltr' });
    expect(el.getResolvedDirection()).toBe('ltr');
    expect(el.style.direction).toBe('');
  });
});

describe('war-direction-change', () => {
  it('is raised once for an ancestor and once for the own dir', async () => {
    const el = await create({ observeDirection: true });
    const seen = listen(el);
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[part=base]')).not.toBeNull());
    document.body.setAttribute('dir', 'rtl');
    await vi.waitFor(() => expect(seen).toEqual([{ direction: 'rtl', previous: 'ltr' }]));
    el.setAttribute('dir', 'ltr');
    await vi.waitFor(() => expect(seen).toHaveLength(2));
    el.setAttribute('dir', 'ltr');
    await el.updateComplete;
    expect(seen).toHaveLength(2);
    document.body.removeAttribute('dir');
  });
});

describe('bidiIsolation', () => {
  it('reads the attribute values and marks the picker only when it is on', async () => {
    for (const [attribute, value, marked] of [['', true, true], ['on', 'on', true], ['auto', 'auto', false], ['off', 'off', false]] as const) {
      const el = await create({}, { 'bidi-isolation': attribute });
      expect(el.bidiIsolation).toBe(value);
      expect(el.hasAttribute('data-bidi-isolation')).toBe(marked);
      el.remove();
    }
  });
});

/** Lets the lazy part and the updates it asks for finish. */
async function settle(el: WarDateTimePicker) {
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => setTimeout(resolve, 20));
    await el.updateComplete;
  }
}

const getPart = (el: WarDateTimePicker, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector)!;

describe('what is turned off again', () => {
  it('a removed picker no longer hears its old ancestors', async () => {
    const box = document.createElement('div');
    document.body.append(box);
    const el = await create({ observeDirection: true });
    box.append(el);
    await settle(el);
    const seen = listen(el);
    el.remove();
    await settle(el);
    box.setAttribute('dir', 'rtl');
    await settle(el);
    expect(seen).toHaveLength(0);
    document.body.append(el);
    await settle(el);
    document.body.setAttribute('dir', 'rtl');
    await settle(el);
    document.body.removeAttribute('dir');
    expect(seen).toHaveLength(1);
  });

  it('an explicit dir wins over the locale and gives it back', async () => {
    const el = await create({ directionSource: 'locale', locale: 'ar' });
    el.setAttribute('dir', 'ltr');
    await settle(el);
    expect([el.getResolvedDirection(), el.style.direction]).toEqual(['ltr', '']);
    el.removeAttribute('dir');
    await settle(el);
    expect(el.getResolvedDirection()).toBe('rtl');
  });

  it('turning the locale source off leaves no dir or lang on the parts', async () => {
    const el = await create({ directionSource: 'locale', locale: 'ar' });
    await settle(el);
    expect(getPart(el, '[part=base]').getAttribute('dir')).toBe('rtl');
    el.directionSource = undefined;
    await settle(el);
    const base = getPart(el, '[part=base]');
    expect([base.getAttribute('dir'), base.getAttribute('lang'), el.style.direction]).toEqual([null, null, '']);
  });

  it('turning bidiIsolation off takes the input styles back', async () => {
    const el = await create({ bidiIsolation: true, locale: 'en-US' });
    await settle(el);
    expect(getPart(el, 'input').style.unicodeBidi).toBe('isolate');
    el.bidiIsolation = undefined;
    await settle(el);
    const { unicodeBidi, direction, textAlign } = getPart(el, 'input').style;
    expect([unicodeBidi, direction, textAlign]).toEqual(['', '', '']);
  });

  it('a malformed locale does not break the picker', async () => {
    const el = await create({ directionSource: 'locale', locale: 'x_y_!' });
    expect(el.shadowRoot!.querySelector('[part=base]')).not.toBeNull();
  });

  it('leaves the inline style of the page alone', async () => {
    const el = await create({ observeDirection: true }, { style: 'direction: rtl' });
    await settle(el);
    expect(el.style.direction).toBe('rtl');
  });
});
