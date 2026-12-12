import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';
import {
  getLocaleText,
  messageKeys,
  registerLocaleText,
  translate,
  unregisterLocaleText,
} from './strings.js';
import {
  closeQuotes,
  localeSeparator,
  withMeridiemPosition,
  withSeparator,
} from './format-options.js';

async function create(
  props: Partial<WarDateTimePicker> = {},
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    timeZone: 'UTC',
    mode: 'time',
    valueType: 'plain-time',
    hourCycle: 'h23',
    display: 'inline',
    inputMode: 'freeText',
    showInput: true,
    label: 'Time',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const input = (el: WarDateTimePicker) =>
  el.shadowRoot!.querySelector<HTMLInputElement>('input[part=input]')!;
const type = async (el: WarDateTimePicker, text: string) => {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  input(el).dispatchEvent(new FocusEvent('blur'));
  await el.updateComplete;
};
const clock = (el: WarDateTimePicker) =>
  String(el.getValue()).slice(0, 5);
const events = (el: WarDateTimePicker, name: string) => {
  const out: unknown[] = [];
  el.addEventListener(`war-${name}`, (e) =>
    out.push((e as CustomEvent).detail),
  );
  return out;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('format-options', () => {
  it('replaces only unquoted colons', () => {
    expect(withSeparator("HH:mm ':'", '.')).toBe("HH'.'mm ':'");
    expect(withSeparator('HH:mm', "a'b")).toBe("HH'a''b'mm");
  });
  it('closes an open quote', () => {
    expect(closeQuotes("HH'h").closed).toBe(true);
    expect(closeQuotes("h 'o''clock'").closed).toBe(false);
  });
  it('moves the day period', () => {
    expect(withMeridiemPosition('hh:mm a', 'before')).toBe('a hh:mm');
    expect(withMeridiemPosition('a hh:mm', 'after')).toBe('hh:mm a');
  });
  it('takes the separator the locale uses', () => {
    expect(localeSeparator('en-US')).toBe(':');
    expect(localeSeparator('fr-CA').trim()).toBe('h');
  });
});

describe('TIME-A04-F05 separator', () => {
  it('shows a custom separator and parses the other ones', async () => {
    const el = await create({
      format: 'HH:mm',
      separator: '.',
      parseSeparators: [':', ' '],
      defaultValue: '14:30',
    });
    expect(input(el).value).toBe('14.30');
    await type(el, '09:15');
    expect(clock(el)).toBe('09:15');
    await type(el, '10 45');
    expect(clock(el)).toBe('10:45');
  });
  it('auto uses what Intl puts between hour and minute', async () => {
    const el = await create({
      format: 'HH:mm',
      separator: 'auto',
      locale: 'fr-CA',
      defaultValue: '14:30',
    });
    expect(input(el).value.replace(/\s/g, '')).toBe('14h30');
  });
  it('cuts a custom separator at five characters', async () => {
    const el = await create({
      format: 'HH:mm',
      separator: '123456789',
      defaultValue: '14:30',
    });
    expect(input(el).value).toBe('1412345' + '30');
  });
});

describe('TIME-A04-F08 meridiem labels', () => {
  it('uses custom labels, token A uppercases, prefixes select', async () => {
    const el = await create({
      hourCycle: 'h12',
      format: 'hh:mm a',
      locale: 'en-US',
      meridiemLabels: { am: 'a.m.', pm: 'p.m.' },
      meridiemParseAliases: { pm: ['evening'] },
      defaultValue: '18:45',
    });
    expect(input(el).value).toBe('06:45 p.m.');
    await type(el, '07:00 EVENING');
    expect(clock(el)).toBe('19:00');
    await type(el, '07:00 a');
    expect(clock(el)).toBe('07:00');
    el.format = 'hh:mm A';
    await el.updateComplete;
    expect(input(el).value).toBe('07:00 A.M.');
  });
  it('Turkish dotted i uppercases locale-sensitively', async () => {
    const el = await create({
      hourCycle: 'h12',
      format: 'hh:mm A',
      locale: 'tr',
      meridiemLabels: { am: 'öö', pm: 'ös' },
      defaultValue: '10:00',
    });
    expect(input(el).value).toBe('10:00 ÖÖ');
  });
  it('identical labels warn and fall back to the locale', async () => {
    const warn: unknown[] = [];
    const original = console.warn;
    console.warn = (m: unknown) => warn.push(m);
    const el = await create({
      hourCycle: 'h12',
      format: 'hh:mm a',
      locale: 'en-US',
      meridiemLabels: { am: 'x', pm: 'x' },
      defaultValue: '18:45',
    });
    console.warn = original;
    expect(input(el).value).toBe('06:45 PM');
    expect(warn).toHaveLength(1);
  });
  it('shows custom labels in the period column', async () => {
    const el = await create({
      display: 'inline',
      hourCycle: 'h12',
      locale: 'en-US',
      meridiemLabels: { am: 'a.m.', pm: 'p.m.' },
    });
    const labels = [
      ...el.shadowRoot!.querySelectorAll('[aria-label=Period] [role=option]'),
    ].map((o) => o.textContent.trim());
    expect(labels).toEqual(['a.m.', 'p.m.']);
  });
});

describe('TIME-A04-F09 meridiem position', () => {
  it('moves AM/PM before the time', async () => {
    const el = await create({
      hourCycle: 'h12',
      format: 'hh:mm a',
      locale: 'en-US',
      meridiemPosition: 'before',
      defaultValue: '18:45',
    });
    expect(input(el).value).toBe('PM 06:45');
    el.meridiemPosition = 'auto';
    await el.updateComplete;
    expect(input(el).value).toBe('06:45 PM');
  });
  it('auto follows the locale order', async () => {
    const el = await create({
      hourCycle: 'h12',
      locale: 'ko-KR',
      defaultValue: '18:45',
    });
    expect(input(el).value.startsWith('오후')).toBe(true);
  });
  it('segments follow the visual order', async () => {
    const el = await create({
      inputMode: 'segments',
      hourCycle: 'h12',
      format: 'hh:mm a',
      meridiemPosition: 'before',
      locale: 'en-US',
      defaultValue: '18:45',
    });
    const kinds = [
      ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part=segment]'),
    ].map((s) => s.dataset.kind);
    expect(kinds).toEqual(['period', 'hour', 'minute']);
  });
});

describe('TIME-A04-F11 / F12 parsing', () => {
  it('tries formats in order and keeps the previous value when invalid', async () => {
    const el = await create({
      format: 'HH:mm',
      parseFormats: ['H.mm', 'Hmm'],
      defaultValue: '10:00',
    });
    await type(el, '9.30');
    expect(clock(el)).toBe('09:30');
    const invalid = events(el, 'invalid');
    await type(el, 'nonsense');
    expect(clock(el)).toBe('09:30');
    expect(invalid).toHaveLength(1);
    expect(invalid[0]).toMatchObject({ text: 'nonsense' });
    expect(input(el).getAttribute('aria-invalid')).toBe('true');
  });
  it('parses native digits, and any digits when asked', async () => {
    const el = await create({
      format: 'HH:mm',
      numberingSystem: 'deva',
      locale: 'hi-IN',
      defaultValue: '10:00',
    });
    await type(el, '१४:३०');
    expect(clock(el)).toBe('14:30');
    await type(el, '٠٩:١٥');
    expect(clock(el)).toBe('14:30');
    el.parseAnyDigits = true;
    await type(el, '٠٩:١٥');
    expect(clock(el)).toBe('09:15');
    await type(el, '１１:２０');
    expect(clock(el)).toBe('11:20');
  });
  it('matches localized meridiem without case or diacritics', async () => {
    const el = await create({
      hourCycle: 'h12',
      format: 'hh:mm a',
      locale: 'en-US',
      meridiemLabels: { am: 'vormittags', pm: 'nachmittäg' },
    });
    await type(el, '03:00 NACHMITTAG');
    expect(clock(el)).toBe('15:00');
  });
});

describe('TIME-A04-F13 edit and value formats', () => {
  it('switches to editFormat while focused and back on blur', async () => {
    const el = await create({
      format: 'h:mm a',
      editFormat: 'HH:mm',
      hourCycle: 'h12',
      locale: 'en-US',
      defaultValue: '18:45',
    });
    expect(input(el).value).toBe('6:45 PM');
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await el.updateComplete;
    expect(input(el).value).toBe('18:45');
    el.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await el.updateComplete;
    expect(input(el).value).toBe('6:45 PM');
  });
  it('valueFormat gives a locale-free ASCII value', async () => {
    const el = await create({
      format: 'HH:mm',
      valueFormat: 'HH.mm',
      locale: 'ar-EG',
      numberingSystem: 'arab',
      value: '18.45',
    });
    expect(el.getValue()).toBe('18.45');
    expect(clock(el).length).toBeGreaterThan(0);
  });
});

describe('TIME-A04-F15 literals', () => {
  it('renders quoted text, doubled quotes, and tolerates an open quote', async () => {
    const el = await create({ format: "HH'h'mm", defaultValue: '18:45' });
    expect(input(el).value).toBe('18h45');
    el.format = "h 'o''clock'";
    el.hourCycle = 'h12';
    await el.updateComplete;
    expect(input(el).value).toBe("6 o'clock");
    const warn: unknown[] = [];
    const original = console.warn;
    console.warn = (m: unknown) => warn.push(m);
    el.format = "HH'h";
    await el.updateComplete;
    console.warn = original;
    expect(input(el).value).toBe('18h');
    expect(warn).toHaveLength(1);
  });
  it('segment navigation skips literals', async () => {
    const el = await create({
      inputMode: 'segments',
      format: "HH'h'mm",
      defaultValue: '18:45',
    });
    const kinds = [
      ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part=segment]'),
    ].map((s) => s.dataset.kind);
    expect(kinds).toEqual(['hour', 'minute']);
  });
});

describe('TIME-A04-F16 / F22 translatable strings', () => {
  it('merges partial messages per key and accepts functions', async () => {
    const el = await create({
      display: 'popup',
      showNowButton: true,
      messages: {
        now: 'Ahora',
        hours: (v) => `H ${String(v['x'] ?? '')}`.trim(),
      },
    });
    el.show();
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[part=now-button]')!.textContent.trim(),
    ).toBe('Ahora');
    expect(el.shadowRoot!.querySelector('[aria-label="H"]')).not.toBeNull();
    expect(el.shadowRoot!.querySelector('[aria-label=Minutes]')).not.toBeNull();
  });
  it('documents a key for every string', () => {
    const keys = messageKeys();
    for (const key of [
      'now',
      'hours',
      'minutes',
      'seconds',
      'clear',
      'cancel',
      'ok',
    ])
      expect(keys).toContain(key);
  });
  it('resolves instance, exact tag, language, then English', () => {
    registerLocaleText('xx', { now: 'N-xx', ok: 'OK-xx' });
    registerLocaleText('xx-YY', { now: 'N-xx-YY' });
    const missing: string[] = [];
    const opts = {
      overrides: { ok: 'OK-instance' },
      onMissing: (k: string) => missing.push(k),
    };
    expect(translate('ok', 'xx-YY', {}, opts)).toBe('OK-instance');
    expect(translate('now', 'xx-YY', {}, opts)).toBe('N-xx-YY');
    expect(translate('cancel', 'xx-YY', {}, { ...opts, overrides: {} })).toBe(
      'Cancel',
    );
    expect(missing).toContain('cancel');
    expect(getLocaleText('xx')).toBeDefined();
    unregisterLocaleText('xx');
    unregisterLocaleText('xx-YY');
    expect(translate('now', 'xx-YY')).toBe('Now');
  });
  it('reports a missing translation once per key and locale', async () => {
    const el = await create({
      display: 'popup',
      showNowButton: true,
      uiLocale: 'zz',
    });
    const seen = events(el, 'missing-translation');
    el.show();
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    const keys = (seen as { key: string }[]).map((s) => s.key);
    expect(keys).toContain('now');
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('TIME-A04-F17 announcements and labels', () => {
  it('fills time params and lets a listener suppress the message', async () => {
    const el = await create({
      hourCycle: 'h12',
      format: 'hh:mm a',
      locale: 'en-US',
      defaultValue: '18:45',
      announce: true,
      commitTriggers: ['enter'],
      announcementMessages: {
        commit: 'Set to {hour}:{minute} {meridiem} ({time})',
      },
    });
    const seen = events(el, 'announce');
    input(el).value = '07:15 AM';
    input(el).dispatchEvent(new Event('input', { bubbles: true }));
    input(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await el.updateComplete;
    expect((seen.at(-1) as { message: string }).message).toBe(
      'Set to 7:15 AM (07:15 AM)',
    );
    el.addEventListener('war-announce', (e) => e.preventDefault());
    const before = el.shadowRoot!.querySelector('[part=live]')?.textContent;
    input(el).value = '08:00 AM';
    input(el).dispatchEvent(new Event('input', { bubbles: true }));
    input(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[part=live]')?.textContent).toBe(
      before,
    );
  });
  it('an external aria-labelledby wins over label', async () => {
    const outside = document.createElement('span');
    outside.id = 'ext';
    outside.textContent = 'Pickup time';
    document.body.append(outside);
    const el = await create({});
    el.setAttribute('aria-labelledby', 'ext');
    el.requestUpdate();
    await el.updateComplete;
    expect(input(el).getAttribute('aria-label')).toBe('Pickup time');
  });
});

describe('TIME-A04-F18 localized validation messages', () => {
  it('fills min, max and time in the display format', async () => {
    const el = await create({
      format: 'h:mm a',
      hourCycle: 'h12',
      locale: 'en-US',
      minTime: '09:00',
      maxTime: '17:00',
      errorMessages: {
        'max-time': 'Closes at {max}, not {time}.',
        'min-time': 'Opens at {min}.',
      },
      defaultValue: '10:00',
    });
    await type(el, '6:30 PM');
    expect(
      el.shadowRoot!.querySelector('[part=error]')?.textContent.trim(),
    ).toBe('Closes at 5:00 PM, not 6:30 PM.');
  });
});

describe('TIME-A04-F21 formatter and parser hooks', () => {
  it('formatter can defer, parser can defer or reject', async () => {
    const el = await create({
      format: 'HH:mm',
      defaultValue: '12:00',
      formatter: (d, c) =>
        d.getUTCHours() === 12 &&
        d.getUTCMinutes() === 0 &&
        c.target === 'input'
          ? 'Noon'
          : undefined,
      parser: (text, c) =>
        text.toLowerCase() === 'noon'
          ? new Date(Date.UTC(1970, 0, 1, 12))
          : text === 'bad'
            ? null
            : c.defaultParse(text),
    });
    expect(input(el).value).toBe('Noon');
    await type(el, '08:30');
    expect(input(el).value).toBe('08:30');
    await type(el, 'noon');
    expect(clock(el)).toBe('12:00');
    const invalid = events(el, 'invalid');
    await type(el, 'bad');
    expect(invalid).toHaveLength(1);
  });
  it('column labels may use the formatter', async () => {
    const el = await create({
      formatter: (d, c) =>
        c.target === 'column' && d.getUTCHours() === 12 ? 'Noon' : undefined,
    });
    const labels = [
      ...el.shadowRoot!.querySelectorAll('[aria-label=Hours] [role=option]'),
    ].map((o) => o.textContent.trim());
    expect(labels[12]).toBe('Noon');
  });
});
