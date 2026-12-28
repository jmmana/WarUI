import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import './full.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const wait = (ms = 60): Promise<void> => new Promise((done) => setTimeout(done, ms));
type Props = Partial<Record<keyof WarDateTimePicker, unknown>>;

async function mount(props: Props = {}): Promise<WarDateTimePicker> {
  const el = document.createElement('war-date-time-picker') as WarDateTimePicker;
  Object.assign(el, { locale: 'en-US', timeZone: 'UTC', ...props });
  document.body.append(el);
  await el.updateComplete;
  await wait();
  return el;
}
const query = <T extends Element = HTMLElement>(el: WarDateTimePicker, selector: string): T =>
  el.shadowRoot!.querySelector<T>(selector)!;
const afternoon = new Date(Date.UTC(2025, 2, 10, 14, 30));

describe('DATE-A02-F10 format fallback', () => {
  const march = new Date(Date.UTC(2025, 2, 12));

  it('keeps a format that does not fit the mode by default', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await mount({ mode: 'date', format: 'yyyy', strictFormat: true, defaultValue: march });
    expect(query<HTMLInputElement>(el, '[part=input]').value).toBe('2025');
  });

  it('shows the default format with formatFallback="default"', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await mount({ mode: 'date', format: 'yyyy', formatFallback: 'default', defaultValue: march });
    expect(query<HTMLInputElement>(el, '[part=input]').value).toBe('3/12/25');
  });
});

describe('DATE-A02-F14 view limits', () => {
  it('warns when startView is under minView', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount({ mode: 'date', startView: 'day', minView: 'month' });
    expect(warn.mock.calls.flat().join(' ')).toContain('startView');
  });
});

describe('DATE-A02-F15 mobile opt-ins', () => {
  it('keeps the field editable and commits at once by default', async () => {
    const el = await mount({ mode: 'date', variant: 'mobile' });
    expect(query<HTMLInputElement>(el, '[part=input]').readOnly).toBe(false);
    expect(el.commitMode).toBe('immediate');
  });

  it('is read-only and waits for OK when asked', async () => {
    const el = await mount({ mode: 'date', variant: 'mobile', commitMode: 'confirm', allowTyping: false, open: true });
    let changes = 0;
    el.addEventListener('war-value-change', () => changes++);
    await wait();
    expect(query<HTMLInputElement>(el, '[part=input]').readOnly).toBe(true);
    query(el, '[data-day$="-14"]').click();
    await wait();
    expect(changes).toBe(0);
  });
});

describe('DATE-A02-F13 portal target', () => {
  it('leaves the popup out of the top layer with portalTarget inline', async () => {
    const show = vi.fn();
    HTMLElement.prototype.showPopover = show;
    await mount({ mode: 'date', portalTarget: 'inline', open: true });
    await wait();
    expect(show).not.toHaveBeenCalled();
    delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
  });
});

describe('DATE-A02-F16 variant switching', () => {
  it('closes before it changes the variant of an open picker', async () => {
    let matches = false;
    const listeners: (() => void)[] = [];
    vi.spyOn(window, 'matchMedia').mockImplementation((media) => ({
      media,
      get matches() {
        return matches;
      },
      addEventListener: (_: string, listener: () => void) => void listeners.push(listener),
      removeEventListener: () => {},
    }) as unknown as MediaQueryList);
    const el = await mount({ mode: 'date', open: true });
    const seen: string[] = [];
    el.addEventListener('war-variant-change', () => seen.push(el.getActiveVariant()));
    matches = true;
    listeners.forEach((listener) => listener());
    await wait();
    expect(seen).toEqual(['mobile']);
    expect(el.open).toBe(false);
  });

  it('renders the desktop variant on a server', async () => {
    const markup = await renderToString({ tag: 'war-date-time-picker', attributes: { mode: 'date' } });
    expect(markup).toContain('part="input"');
    expect(markup.replace(/<style[\s\S]*?<\/style>/g, '')).not.toContain('<div part="sheet"');
  });
});

describe('DATE-A02-F19 tab values', () => {
  const tabs = (el: WarDateTimePicker): string[] =>
    [...el.shadowRoot!.querySelectorAll('[role=tab]')].map((tab) => tab.textContent!.replace(/\s+/g, ' ').trim());

  it('names the tabs alone by default', async () => {
    const el = await mount({ mode: 'datetime', datetimeLayout: 'tabs', display: 'inline', defaultValue: afternoon });
    expect(tabs(el)).toEqual(['date', 'time']);
  });

  it('adds the picked date and time with showTabValues', async () => {
    const el = await mount({ mode: 'datetime', datetimeLayout: 'tabs', display: 'inline', defaultValue: afternoon, showTabValues: true, hourCycle: 'h23' });
    expect(tabs(el)).toEqual(['date Mar 10, 2025', 'time 14:30']);
  });
});

describe('DATE-A02-F25 combobox', () => {
  it.each(['date', 'time', 'datetime', 'month', 'year', 'quarter', 'week'])('marks the popup field of %s mode', async (mode) => {
    const el = await mount({ mode });
    const field = query(el, '[part=input]');
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(el.shadowRoot!.getElementById(field.getAttribute('aria-controls')!)).not.toBeNull();
  });

  it('leaves an inline field as a text box', async () => {
    const el = await mount({ mode: 'date', display: 'inline', showInput: true });
    expect(query(el, '[part=input]').hasAttribute('role')).toBe(false);
  });
});
