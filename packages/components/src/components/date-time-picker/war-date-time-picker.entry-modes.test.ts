import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function settle(el: WarDateTimePicker): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}
async function create(
  setup: (el: WarDateTimePicker) => void,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  el.valueType = 'date';
  el.mode = 'date';
  el.today = Date.UTC(2024, 2, 15);
  setup(el);
  document.body.append(el);
  await settle(el);
  return el;
}
const field = (el: WarDateTimePicker): HTMLInputElement =>
  el.shadowRoot!.querySelector<HTMLInputElement>('input[part=input]')!;
async function enter(el: WarDateTimePicker, text: string): Promise<void> {
  field(el).value = text;
  field(el).dispatchEvent(new Event('input', { bubbles: true }));
  await settle(el);
  field(el).dispatchEvent(new FocusEvent('blur'));
  await settle(el);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('shorthand entry', () => {
  const DAY = 86_400_000;
  const cases: [string, number][] = [
    ['tomorrow', DAY],
    ['yesterday', -DAY],
    ['+3d', 3 * DAY],
    ['-1w', -7 * DAY],
  ];
  it.each(cases)('parses %s relative to today', async (text, offset) => {
    const el = await create((e) => {
      e.shorthand = true;
    });
    await enter(el, 'today');
    const base = (el.getValue() as Date | null)?.getTime() ?? 0;
    expect(base).toBeGreaterThan(0);
    await enter(el, text);
    expect((el.getValue() as Date | null)?.getTime()).toBe(base + offset);
  });

  it.each(['+1m', '+1y', 'next mon', 'last fri', 'this fri'])(
    'parses %s to a date',
    async (text) => {
      const el = await create((e) => {
        e.shorthand = true;
      });
      await enter(el, text);
      expect(el.getValue()).toBeInstanceOf(Date);
    },
  );

  it('accepts registered words', async () => {
    const el = await create((e) => {
      e.shorthand = true;
      e.shorthands = { launch: () => new Date(Date.UTC(2024, 11, 1)) };
    });
    await enter(el, 'launch');
    expect((el.getValue() as Date | null)?.getTime()).toBe(
      Date.UTC(2024, 11, 1),
    );
  });
});

describe('mask, lenient and partial entry', () => {
  it('masks digits into the pattern while typing', async () => {
    const el = await create((e) => {
      e.format = 'dd/MM/yyyy';
      e.mask = true;
    });
    field(el).value = '14032024';
    field(el).dispatchEvent(new Event('input', { bubbles: true }));
    await settle(el);
    expect(field(el).value).toBe('14/03/2024');
  });

  it('parses loosely typed separators when lenient', async () => {
    const el = await create((e) => {
      e.format = 'dd/MM/yyyy';
      e.lenient = true;
    });
    await enter(el, '14-3-2024');
    expect((el.getValue() as Date | null)?.getTime()).toBe(
      Date.UTC(2024, 2, 14),
    );
  });

  it('completes a partial date with the current year', async () => {
    const el = await create((e) => {
      e.format = 'dd/MM/yyyy';
      e.partialDateCompletion = true;
    });
    await enter(el, '14/03');
    expect((el.getValue() as Date | null)?.getUTCMonth()).toBe(2);
  });
});
