/** DATE-A14: where things sit and how they are written (F04, F05, F07, F10, F12, F14). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

const sources = import.meta.glob<string>(['./*styles*.ts', './features/*styles*.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

afterEach(() => {
  document.body.innerHTML = '';
});

async function create(props: Record<string, unknown> = {}, attributes: Record<string, string> = {}) {
  const el = new WarDateTimePicker();
  Object.assign(el, { mode: 'date', display: 'inline', defaultValue: '2024-03-15', ...props });
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

/** The value of the last committed change. */
const committed = (el: WarDateTimePicker) => {
  const seen: { value?: unknown } = {};
  el.addEventListener('war-value-change', (event) => (seen.value = (event as CustomEvent<{ value: unknown }>).detail.value));
  return seen;
};

const part = (el: WarDateTimePicker, name: string) => el.renderRoot.querySelector<HTMLElement>(`[part~=${name}]`)!;
/** The weekday of the first cell of the grid, 0 for Sunday. */
const firstWeekday = (el: WarDateTimePicker) =>
  new Date(el.renderRoot.querySelector('[data-day]')!.getAttribute('data-day')!).getUTCDay();

describe('F04 navigation arrows', () => {
  it('mirrors a replacement arrow the font would not mirror, in rtl only', async () => {
    const el = await create({ icons: { previous: '←', next: '→' } }, { dir: 'rtl' });
    await vi.waitFor(() => expect(part(el, 'previous').style.transform).toBe('scaleX(-1)'));
    expect(part(el, 'previous').textContent.trim()).toBe('←');
    el.setAttribute('dir', 'ltr');
    el.requestUpdate();
    await vi.waitFor(() => expect(part(el, 'previous').style.transform).toBe(''));
  });

  it('leaves a mirrored character alone and obeys iconMirror', async () => {
    const el = await create({ icons: { previous: '‹', next: '›' } }, { dir: 'rtl' });
    await vi.waitFor(() => expect(part(el, 'next').textContent.trim()).toBe('›'));
    expect(part(el, 'next').style.transform).toBe('');
    el.iconMirror = { next: 'always', previous: 'never' };
    await vi.waitFor(() => expect(part(el, 'next').style.transform).toBe('scaleX(-1)'));
    expect(part(el, 'previous').style.direction).toBe('ltr');
    el.iconMirror = undefined;
    await vi.waitFor(() => expect(part(el, 'next').style.transform).toBe(''));
    expect(part(el, 'previous').style.direction).toBe('');
  });
});

describe('F05 first day of the week', () => {
  it('stays Monday unless the locale is asked for', async () => {
    const el = await create({ locale: 'fa-IR' });
    expect(firstWeekday(el)).toBe(1);
  });

  it('follows the locale with first-day-of-week="locale", and still reads a number', async () => {
    const el = await create({ locale: 'fa-IR' }, { 'first-day-of-week': 'locale' });
    await vi.waitFor(() => expect(firstWeekday(el)).toBe(6));
    el.setAttribute('first-day-of-week', '3');
    await el.updateComplete;
    expect(el.firstDayOfWeek).toBe(3);
    await vi.waitFor(() => expect(firstWeekday(el)).toBe(3));
  });
});

describe('F07 placement', () => {
  it('still honours a physical side, and warns once that 3.0.0 will refuse it', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await create({ display: 'popup', placement: 'left', devWarnings: true });
    el.show();
    await el.updateComplete;
    const { popupOptions } = el as unknown as { popupOptions: { placement?: string } };
    await vi.waitFor(() => expect(popupOptions.placement).toBe('left'));
    el.hide();
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    expect(warn.mock.calls.filter(([message]) => String(message).includes('placement "left" is physical and 3.0.0 will refuse it'))).toHaveLength(1);
    warn.mockRestore();
  });
});

describe('F10 logical CSS', () => {
  it('has no physical side in any stylesheet', () => {
    const physical = /(?:^|[\s;{])(?:(?:margin|padding|border)-(?:left|right)\b|(?:left|right)\s*:|float\s*:|text-align\s*:\s*(?:left|right))/;
    expect(Object.keys(sources).length).toBeGreaterThan(1);
    for (const [file, text] of Object.entries(sources)) expect(text.match(physical)?.[0], file).toBeUndefined();
  });

  it('offers logical tokens for the cell padding and the header gap', () => {
    const all = Object.values(sources).join('\n');
    expect(all).toContain('padding-inline-start: var(--war-dp-cell-padding-inline-start, var(--war-space-xs))');
    expect(all).toContain('gap: var(--war-dp-header-gap, var(--war-space-xs))');
  });
});

describe('F12 native digits', () => {
  it('shows and reads the digits of the locale', async () => {
    const el = await create({ display: 'popup', locale: 'ar-EG', numberingSystem: 'locale', inputMode: 'freeText', valueType: 'plain-date' });
    const input = el.renderRoot.querySelector('input')!;
    await vi.waitFor(() => expect(input.value).toMatch(/[٠-٩]/));
    const change = committed(el);
    input.value = '٢٠٢٤-٠٣-٢٠';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(change.value).toBe('2024-03-20'));
  });
});

describe('F12 grid and Persian digits', () => {
  it('draws the days in the digits and reads the other Arabic set too', async () => {
    const el = await create({ locale: 'ar-EG', numberingSystem: 'locale', inputMode: 'freeText', valueType: 'plain-date' });
    const change = committed(el);
    await vi.waitFor(() => expect(el.renderRoot.querySelector('[data-day="2024-03-15"]')!.textContent).toContain('١٥'));
    el.display = 'popup';
    await el.updateComplete;
    const input = el.renderRoot.querySelector('input')!;
    input.value = '۲۰۲۴-۰۳-۲۱';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(change.value).toBe('2024-03-21'));
  });
});

describe('F14 adornments', () => {
  const order = (el: WarDateTimePicker) =>
    [...part(el, 'base').children].map((child) => child.getAttribute('name') ?? child.getAttribute('part')).filter(Boolean);

  it('keeps the button after the field, or before it with trigger-position="start"', async () => {
    const el = await create({ display: 'popup' });
    const before = order(el);
    expect(before[0]).toBe('start-adornment');
    expect(before.at(-1)).toBe('end-adornment');
    expect(before.indexOf('trigger')).toBeGreaterThan(1);
    el.setAttribute('trigger-position', 'start');
    await el.updateComplete;
    expect(order(el)[1]).toBe('trigger');
  });
});
