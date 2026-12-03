import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  setup: (el: WarDateTimePicker) => void = () => undefined,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const root = (el: WarDateTimePicker): ShadowRoot => {
  if (!el.shadowRoot) throw new Error('no shadow root');
  return el.shadowRoot;
};
const input = (el: WarDateTimePicker): HTMLInputElement => {
  const node = root(el).querySelector<HTMLInputElement>('[part=input]');
  if (!node) throw new Error('no input');
  return node;
};

async function type(el: WarDateTimePicker, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await el.updateComplete;
}

const cells = (el: WarDateTimePicker): HTMLButtonElement[] => [
  ...root(el).querySelectorAll<HTMLButtonElement>('[data-cell]'),
];

async function click(el: WarDateTimePicker, node: Element): Promise<void> {
  (node as HTMLElement).click();
  await el.updateComplete;
}

const button = (el: WarDateTimePicker, label: string): HTMLButtonElement => {
  const node = [...root(el).querySelectorAll<HTMLButtonElement>('button')].find(
    (b) =>
      b.textContent.trim() === label || b.getAttribute('aria-label') === label,
  );
  if (!node) throw new Error(`no button ${label}`);
  return node;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('picker modes: formats and typed input', () => {
  it('uses a default pattern per mode', async () => {
    const cases: [WarDateTimePicker['mode'], string][] = [
      ['date', '2024-05-17'],
      ['time', '14:30'],
      ['datetime', '2024-05-17 14:30'],
      ['month', '2024-05'],
      ['quarter', '2024-Q2'],
      ['year', '2024'],
      ['decade', '2020s'],
      ['week', '2024-W20'],
    ];
    for (const [mode, text] of cases) {
      const el = await create((e) => {
        e.mode = mode;
        e.defaultValue = new Date('2024-05-17T14:30:00Z');
      });
      expect(input(el).value, mode).toBe(text);
    }
  });

  it('formats and parses with a custom token pattern and locale month names', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.format = 'dd MMM yyyy';
      e.locale = 'en-US';
    });
    await type(el, '05 Mar 2024');
    expect(el.getValue()).toEqual(new Date('2024-03-05T00:00:00Z'));
    expect(input(el).value).toBe('05 Mar 2024');
  });

  it('accepts ISO text unless strictFormat is on', async () => {
    const lenient = await create((e) => {
      e.mode = 'date';
      e.format = 'dd/MM/yyyy';
    });
    await type(lenient, '2024-03-05');
    expect(lenient.getValue()).toEqual(new Date('2024-03-05T00:00:00Z'));
    const strict = await create((e) => {
      e.mode = 'date';
      e.format = 'dd/MM/yyyy';
      e.strictFormat = true;
    });
    await type(strict, '2024-03-05');
    expect(strict.getValue()).toBeNull();
    expect(strict.validity?.badInput ?? true).toBe(true);
  });

  it('parses typed periods into their representative value', async () => {
    const q = await create((e) => {
      e.mode = 'quarter';
    });
    await type(q, '2024-Q3');
    expect(q.getValue()).toEqual(new Date('2024-07-01T00:00:00Z'));
    const w = await create((e) => {
      e.mode = 'week';
    });
    await type(w, '2024-W20');
    expect(w.getValue()).toEqual(new Date('2024-05-13T00:00:00Z'));
    const end = await create((e) => {
      e.mode = 'month';
      e.periodValue = 'end';
    });
    await type(end, '2024-02');
    expect(end.getValue()).toEqual(new Date('2024-02-29T23:59:59.999Z'));
  });

  it('emits a range for periodValue range', async () => {
    const el = await create((e) => {
      e.mode = 'year';
      e.periodValue = 'range';
    });
    await type(el, '2024');
    expect(el.getValue()).toEqual({
      start: new Date('2024-01-01T00:00:00Z'),
      end: new Date('2024-12-31T23:59:59.999Z'),
    });
  });

  it('warns once and emits when the format does not fit the mode', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const events: unknown[] = [];
    const el = new WarDateTimePicker();
    el.mode = 'date';
    el.format = 'yyyy-MM-dd HH:mm';
    el.addEventListener('war-format-warning', (e) =>
      events.push((e as CustomEvent).detail),
    );
    document.body.append(el);
    await el.updateComplete;
    expect(events).toHaveLength(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('picker modes: panel and views', () => {
  it('opens a day grid, selects a date and closes', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    const changes: unknown[] = [];
    el.addEventListener('war-value-change', (e) =>
      changes.push((e as CustomEvent<{ value: unknown }>).detail.value),
    );
    el.show();
    await el.updateComplete;
    expect(el.open).toBe(true);
    const day = cells(el).find(
      (c) => c.textContent.trim() === '20' && !c.hasAttribute('data-outside'),
    );
    await click(el, day as Element);
    expect(changes).toEqual([new Date('2024-05-20T00:00:00Z')]);
    expect(el.open).toBe(false);
  });

  it('drills down from year to month to day and back up', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.display = 'inline';
      e.startView = 'year';
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    const views: string[] = [];
    el.addEventListener('war-view-change', (e) =>
      views.push((e as CustomEvent<{ view: string }>).detail.view),
    );
    expect(el.currentView).toBe('year');
    await click(
      el,
      cells(el).find((c) => c.textContent.trim() === '2023') as Element,
    );
    expect(el.currentView).toBe('month');
    await click(
      el,
      cells(el).find((c) => c.textContent.trim() === 'Feb') as Element,
    );
    expect(el.currentView).toBe('day');
    await click(el, root(el).querySelector('[part=title]') as Element);
    expect(el.currentView).toBe('month');
    expect(views).toEqual(['month', 'day', 'month']);
  });

  it('limits views with minView and maxView', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.display = 'inline';
      e.maxView = 'month';
    });
    const title = root(el).querySelector<HTMLButtonElement>('[part=title]');
    await click(el, title as Element);
    await click(el, title as Element);
    expect(el.currentView).toBe('month');
    expect(title?.disabled).toBe(true);
    expect(el.setView('year')).toBe(false);
  });

  it('selects a month, quarter, year, decade and week in their modes', async () => {
    const expectations: [WarDateTimePicker['mode'], string, string][] = [
      ['month', 'Mar', '2024-03-01T00:00:00.000Z'],
      ['quarter', 'Q3', '2024-07-01T00:00:00.000Z'],
      ['year', '2022', '2022-01-01T00:00:00.000Z'],
      ['decade', '2010s', '2010-01-01T00:00:00.000Z'],
    ];
    for (const [mode, label, iso] of expectations) {
      const el = await create((e) => {
        e.mode = mode;
        e.display = 'inline';
        e.defaultValue = new Date('2024-05-17T00:00:00Z');
      });
      await click(
        el,
        cells(el).find((c) => c.textContent.trim() === label) as Element,
      );
      expect((el.getValue() as Date).toISOString(), mode).toBe(iso);
    }
    const week = await create((e) => {
      e.mode = 'week';
      e.display = 'inline';
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    await click(
      week,
      cells(week).find(
        (c) => c.textContent.trim() === '16' && !c.hasAttribute('data-outside'),
      ) as Element,
    );
    expect(week.getValue()).toEqual(new Date('2024-05-13T00:00:00Z'));
  });

  it('moves the cursor with the keyboard', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.display = 'inline';
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    const grid = root(el).querySelector('[role=grid]') as HTMLElement;
    grid.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    grid.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    await el.updateComplete;
    const focusable = cells(el).find((c) => c.tabIndex === 0);
    expect(focusable?.textContent.trim()).toBe('25');
    grid.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }),
    );
    await el.updateComplete;
    expect(root(el).querySelector('[part=title]')?.textContent.trim()).toBe(
      'June 2024',
    );
  });

  it('shows week numbers under the chosen week system', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.display = 'inline';
      e.showWeekNumbers = true;
      e.defaultValue = new Date('2024-01-03T00:00:00Z');
    });
    const numbers = [...root(el).querySelectorAll('.week-number')].map((n) =>
      n.textContent.trim(),
    );
    expect(numbers.slice(1, 3)).toEqual(['1', '2']);
    el.weekNumbering = 'us';
    await el.updateComplete;
    expect(
      [...root(el).querySelectorAll('.week-number')].map((n) =>
        n.textContent.trim(),
      )[1],
    ).toBe('1');
  });

  it('disables cells outside min and max', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.display = 'inline';
      e.min = new Date('2024-05-10T00:00:00Z');
      e.max = new Date('2024-05-20T00:00:00Z');
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    const day = (n: string) =>
      cells(el).find(
        (c) => c.textContent.trim() === n && !c.hasAttribute('data-outside'),
      );
    expect(day('9')?.disabled).toBe(true);
    expect(day('15')?.disabled).toBe(false);
    expect(day('21')?.disabled).toBe(true);
  });

  it('shows fiscal quarters', async () => {
    const el = await create((e) => {
      e.mode = 'quarter';
      e.display = 'inline';
      e.fiscalYearStartMonth = 4;
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    await click(
      el,
      cells(el).find((c) => c.textContent.trim() === 'Q4') as Element,
    );
    expect(el.getValue()).toEqual(new Date('2025-01-01T00:00:00Z'));
  });
});

describe('picker modes: time and datetime', () => {
  it('picks hours, minutes and a 12-hour period', async () => {
    const el = await create((e) => {
      e.mode = 'time';
      e.display = 'inline';
      e.hourCycle = 'h12';
      e.minuteStep = 15;
      e.defaultValue = new Date('1970-01-01T09:00:00Z');
    });
    const option = (label: string, column: string) =>
      [...root(el).querySelectorAll(`[aria-label="${column}"] button`)].find(
        (b) => b.textContent.trim() === label,
      ) as Element;
    await click(el, option('45', 'Minutes'));
    await click(el, option('PM', 'Period'));
    await click(el, option('03', 'Hours'));
    const value = el.getValue() as Date;
    expect(value.getUTCHours()).toBe(15);
    expect(value.getUTCMinutes()).toBe(45);
  });

  it('keeps the time when a date is picked in datetime mode and supports tabs', async () => {
    const el = await create((e) => {
      e.mode = 'datetime';
      e.display = 'inline';
      e.datetimeLayout = 'tabs';
      e.defaultValue = new Date('2024-05-17T14:30:00Z');
    });
    expect(root(el).querySelector('[part=time]')).toBeNull();
    await click(
      el,
      cells(el).find(
        (c) => c.textContent.trim() === '20' && !c.hasAttribute('data-outside'),
      ) as Element,
    );
    expect(el.getValue()).toEqual(new Date('2024-05-20T14:30:00Z'));
    expect(root(el).querySelector('[part=time]')).not.toBeNull();
    expect(root(el).querySelector('[part=calendar]')).toBeNull();
  });

  it('renders side-by-side and stacked layouts', async () => {
    for (const layout of ['side-by-side', 'stacked'] as const) {
      const el = await create((e) => {
        e.mode = 'datetime';
        e.display = 'inline';
        e.datetimeLayout = layout;
      });
      expect(
        root(el).querySelector('.panel')?.getAttribute('data-layout'),
      ).toBe(layout);
      expect(root(el).querySelector('[part=calendar]')).not.toBeNull();
      expect(root(el).querySelector('[part=time]')).not.toBeNull();
    }
  });

  it('applies a confirm commit mode only on OK', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.commitMode = 'confirm';
      e.defaultValue = new Date('2024-05-17T00:00:00Z');
    });
    el.show();
    await el.updateComplete;
    await click(
      el,
      cells(el).find(
        (c) => c.textContent.trim() === '20' && !c.hasAttribute('data-outside'),
      ) as Element,
    );
    expect(el.getValue()).toEqual(new Date('2024-05-17T00:00:00Z'));
    expect(el.open).toBe(true);
    await click(el, button(el, 'OK'));
    expect(el.getValue()).toEqual(new Date('2024-05-20T00:00:00Z'));
    expect(el.open).toBe(false);
    el.show();
    await el.updateComplete;
    await click(
      el,
      cells(el).find(
        (c) => c.textContent.trim() === '25' && !c.hasAttribute('data-outside'),
      ) as Element,
    );
    await click(el, button(el, 'Cancel'));
    expect(el.getValue()).toEqual(new Date('2024-05-20T00:00:00Z'));
  });
});

describe('picker modes: switching, variants and native input', () => {
  it('switches modes at runtime, coerces the value and emits mode-change', async () => {
    const el = await create((e) => {
      e.mode = 'datetime';
      e.defaultValue = new Date('2024-05-17T14:30:00Z');
    });
    const changes: unknown[] = [];
    el.addEventListener('war-mode-change', (e) =>
      changes.push((e as CustomEvent<{ mode: string }>).detail.mode),
    );
    el.mode = 'month';
    await el.updateComplete;
    expect(el.getValue()).toEqual(new Date('2024-05-01T00:00:00Z'));
    expect(input(el).value).toBe('2024-05');
    expect(changes).toEqual(['month']);
  });

  it('restricts the switcher to allowedModes', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await create((e) => {
      e.mode = 'date';
      e.devWarnings = true;
      e.allowedModes = ['date', 'month', 'year'];
      e.display = 'inline';
    });
    const switcher = [
      ...root(el).querySelectorAll('[part=mode-switcher] button'),
    ];
    expect(switcher.map((b) => b.textContent.trim())).toEqual([
      'date',
      'month',
      'year',
    ]);
    await click(el, switcher[1] as Element);
    expect(el.mode).toBe('month');
    expect(el.setMode('week')).toBe(false);
    expect(warn).toHaveBeenCalled();
    expect(el.mode).toBe('month');
  });

  it('resolves the variant from the media query and honours overrides', async () => {
    const listeners: (() => void)[] = [];
    let matches = true;
    vi.stubGlobal('matchMedia', () => ({
      get matches() {
        return matches;
      },
      addEventListener: (_: string, l: () => void) => listeners.push(l),
      removeEventListener: () => undefined,
    }));
    const el = await create();
    expect(el.resolvedVariant).toBe('mobile');
    matches = false;
    for (const l of listeners) l();
    await el.updateComplete;
    expect(el.resolvedVariant).toBe('desktop');
    el.variant = 'mobile';
    expect(el.resolvedVariant).toBe('mobile');
    vi.unstubAllGlobals();
  });

  it('renders a native input on the mobile variant when asked', async () => {
    const el = await create((e) => {
      e.mode = 'datetime';
      e.variant = 'mobile';
      e.useNativeOnMobile = true;
      e.defaultValue = new Date('2024-05-17T14:30:00Z');
    });
    expect(input(el).type).toBe('datetime-local');
    expect(input(el).value).toBe('2024-05-17T14:30');
    input(el).value = '2024-06-01T08:15';
    input(el).dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.getValue()).toEqual(new Date('2024-06-01T08:15:00Z'));
    el.mode = 'month';
    await el.updateComplete;
    expect(input(el).type).toBe('text');
  });
});
