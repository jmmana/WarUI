import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  setup: (el: WarDateTimePicker) => void = () => undefined,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  el.valueType = 'date';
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
  const node = root(el).querySelector<HTMLInputElement>('input[part=input]');
  if (!node) throw new Error('no input');
  return node;
};
const segments = (el: WarDateTimePicker): HTMLElement[] => [
  ...root(el).querySelectorAll<HTMLElement>('[part=segment]'),
];

async function type(el: WarDateTimePicker, text: string): Promise<void> {
  input(el).value = text;
  input(el).dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
}
async function press(
  el: WarDateTimePicker,
  name: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  input(el).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }),
  );
  await el.updateComplete;
}
async function blur(el: WarDateTimePicker): Promise<void> {
  input(el).dispatchEvent(new FocusEvent('blur'));
  await el.updateComplete;
}
async function segKey(
  el: WarDateTimePicker,
  index: number,
  key: string,
  init: KeyboardEventInit = {},
): Promise<void> {
  const node = segments(el)[index];
  node?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
  await el.updateComplete;
}
async function segType(el: WarDateTimePicker, text: string): Promise<void> {
  for (const c of text) {
    const active = root(el).querySelector<HTMLElement>(
      '[part=segment][data-active]',
    );
    active?.dispatchEvent(
      new KeyboardEvent('keydown', { key: c, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  }
}
const events = (el: HTMLElement, name: string): unknown[] => {
  const out: unknown[] = [];
  el.addEventListener(name, (e) => out.push((e as CustomEvent).detail));
  return out;
};

afterEach(() => document.body.replaceChildren());

describe('free-text entry', () => {
  it('commits typed text on blur with a custom format and runtime format change', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.format = 'MM/dd/yyyy';
    });
    const changes = events(el, 'war-value-change');
    await type(el, ' 03/14/2025 ');
    await blur(el);
    expect(changes).toHaveLength(1);
    expect(el.getValue()).toEqual(new Date('2025-03-14T00:00:00Z'));
    el.format = 'dd.MM.yyyy';
    await el.updateComplete;
    expect(input(el).value).toBe('14.03.2025');
    expect(changes).toHaveLength(1);
    await type(el, '');
    await blur(el);
    expect(el.getValue()).toBeNull();
  });

  it('shows an auto placeholder and an associated format hint', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.format = 'MM/dd/yyyy';
      e.placeholder = 'auto';
      e.showFormatHint = true;
    });
    expect(input(el).placeholder).toBe('MM/dd/yyyy');
    const hint = root(el).querySelector('[part=hint]');
    expect(hint?.textContent.trim()).toBe('Format: MM/DD/YYYY');
    expect(input(el).getAttribute('aria-describedby')).toBe(hint?.id);
    el.formatHint = 'Use month first';
    el.hintPosition = 'inline-suffix';
    await el.updateComplete;
    expect(
      root(el).querySelector('[part=base] [part=hint]')?.textContent.trim(),
    ).toBe('Use month first');
  });

  it('honours clear button visibility and emits cleared', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.clearable = true;
      e.defaultValue = new Date('2025-03-14T00:00:00Z');
    });
    const cleared = events(el, 'war-cleared');
    const clear = root(el).querySelector<HTMLButtonElement>('[part=clear]');
    clear?.click();
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    expect(cleared).toHaveLength(1);
    expect(root(el).querySelector('[part=clear]')).toBeNull();
    el.clearButtonVisibility = 'always';
    el.clearButtonLabel = 'Remove date';
    await el.updateComplete;
    expect(
      root(el).querySelector('[part=clear]')?.getAttribute('aria-label'),
    ).toBe('Remove date');
    el.readonly = true;
    await el.updateComplete;
    expect(root(el).querySelector('[part=clear]')).toBeNull();
  });

  it('commits on the configured triggers only', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.commitTriggers = ['enter'];
    });
    const changes = events(el, 'war-value-change');
    const inputs = events(el, 'war-input-change');
    await type(el, '2025-03-14');
    expect(changes).toHaveLength(0);
    expect(inputs).toHaveLength(1);
    await blur(el);
    expect(changes).toHaveLength(0);
    await type(el, '2025-03-15');
    await press(el, 'Enter');
    expect(changes).toHaveLength(1);
    const complete = await create((e) => {
      e.mode = 'date';
      e.commitTriggers = ['complete'];
    });
    const done = events(complete, 'war-value-change');
    await type(complete, '2025-03-14');
    expect(done).toHaveLength(1);
  });

  it('applies the invalid-entry policy on blur', async () => {
    const make = async (policy: 'revert' | 'keep' | 'clear') => {
      const el = await create((e) => {
        e.mode = 'date';
        e.invalidOnBlur = policy;
        e.errorMessage = 'Enter a valid date';
        e.defaultValue = new Date('2025-03-14T00:00:00Z');
      });
      await type(el, 'nonsense');
      await blur(el);
      return el;
    };
    const revert = await make('revert');
    expect(input(revert).value).toBe('2025-03-14');
    const keep = await make('keep');
    expect(input(keep).value).toBe('nonsense');
    expect(root(keep).querySelector('[part=error]')?.textContent.trim()).toBe(
      'Enter a valid date',
    );
    const clear = await make('clear');
    expect(clear.getValue()).toBeNull();
  });

  it('reverts on Escape unless disabled and fires reverted', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.commitTriggers = ['enter'];
      e.defaultValue = new Date('2025-03-14T00:00:00Z');
    });
    const reverted = events(el, 'war-reverted');
    await type(el, '2025-04-01');
    await press(el, 'Escape');
    expect(input(el).value).toBe('2025-03-14');
    expect(reverted).toHaveLength(1);
    el.escapeReverts = false;
    await el.updateComplete;
    await type(el, '2025-04-01');
    await press(el, 'Escape');
    expect(reverted).toHaveLength(1);
  });

  it('tries several parse formats, reports parsedWith and a parse hook', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.format = 'd MMM yyyy';
      e.locale = 'en-US';
      e.parseFormats = ['dd/MM/yyyy', 'yyyyMMdd'];
    });
    await type(el, '14/03/2025');
    expect(el.parsedWith).toBe('dd/MM/yyyy');
    expect(el.getValue()).toEqual(new Date('2025-03-14T00:00:00Z'));
    el.parse = (text) =>
      text === 'tomorrow' ? new Date('2030-01-02T00:00:00Z') : undefined;
    await type(el, 'tomorrow');
    expect(el.parsedWith).toBe('hook');
    expect(el.getValue()).toEqual(new Date('2030-01-02T00:00:00Z'));
  });

  it('expands or rejects two-digit years', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.format = 'MM/dd/yy';
      e.twoDigitYear = 'pivot';
      e.twoDigitYearPivot = 50;
    });
    await type(el, '03/14/49');
    expect((el.getValue() as Date).getUTCFullYear()).toBe(2049);
    await type(el, '03/14/50');
    expect((el.getValue() as Date).getUTCFullYear()).toBe(1950);
    el.twoDigitYear = 'reject';
    await el.updateComplete;
    await type(el, '03/14/24');
    await blur(el);
    expect(el.getValue()).toEqual(new Date('1950-03-14T00:00:00Z'));
  });

  it('handles paste: parse, reject and disabled', async () => {
    const el = await create((e) => {
      e.mode = 'date';
    });
    const rejected = events(el, 'war-paste-rejected');
    expect(el.pasteText('2025-03-14')).toBe(true);
    expect(el.getValue()).toEqual(new Date('2025-03-14T00:00:00Z'));
    expect(el.pasteText('garbage')).toBe(false);
    expect(el.getValue()).toEqual(new Date('2025-03-14T00:00:00Z'));
    expect(rejected).toHaveLength(1);
    el.pasteMode = 'disabled';
    expect(el.pasteText('2025-04-01')).toBe(false);
  });

  it('is popup-only when the input is not editable', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.inputEditable = false;
    });
    expect(input(el).readOnly).toBe(true);
    await press(el, 'Enter');
    expect(el.open).toBe(true);
    el.hide();
    el.openOnInputClick = true;
    await el.updateComplete;
    input(el).click();
    expect(el.open).toBe(true);
  });

  it('keeps read-only focusable and no popup; disabled is disabled', async () => {
    const ro = await create((e) => {
      e.mode = 'date';
      e.readonly = true;
    });
    expect(input(ro).readOnly).toBe(true);
    await press(ro, 'ArrowDown', { altKey: true });
    expect(ro.open).toBe(false);
    const off = await create((e) => {
      e.disabled = true;
    });
    expect(input(off).disabled).toBe(true);
  });

  it('exposes keyboard hints and announces typed entry', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.inputModeHint = 'numeric';
      e.autocomplete = 'bday';
      e.announce = true;
      e.announceVerbosity = 'minimal';
    });
    expect(input(el).getAttribute('inputmode')).toBe('numeric');
    expect(input(el).getAttribute('autocomplete')).toBe('bday');
    const announced = events(el, 'war-announce');
    await type(el, 'nope');
    await blur(el);
    expect(announced.length).toBeGreaterThan(0);
    expect(root(el).querySelector('[part=live]')?.textContent).toContain(
      'Invalid',
    );
    el.announcementMessages = { error: 'Bad: {text}' };
    await type(el, 'zzz');
    await blur(el);
    expect(root(el).querySelector('[part=live]')?.textContent.trim()).toBe(
      'Bad: zzz',
    );
  });

  it('enforces min and max on typed entry', async () => {
    const el = await create((e) => {
      e.mode = 'date';
      e.min = new Date('2025-01-01T00:00:00Z');
      e.max = new Date('2025-12-31T00:00:00Z');
      e.outOfRange = 'clamp';
    });
    await type(el, '2030-01-01');
    await blur(el);
    expect(el.getValue()).toEqual(new Date('2025-12-31T00:00:00Z'));
  });
});

describe('segment entry', () => {
  const make = (setup: (e: WarDateTimePicker) => void = () => undefined) =>
    create((e) => {
      e.mode = 'datetime';
      e.format = 'MM/dd/yyyy HH:mm';
      e.inputMode = 'segments';
      setup(e);
    });

  it('renders spinbutton segments with ARIA values', async () => {
    const el = await make((e) => {
      e.defaultValue = new Date('2025-03-14T09:05:00Z');
    });
    const spin = segments(el);
    expect(spin.map((s) => s.textContent)).toEqual([
      '03',
      '14',
      '2025',
      '09',
      '05',
    ]);
    expect(spin[0]?.getAttribute('role')).toBe('spinbutton');
    expect(spin[0]?.getAttribute('aria-label')).toBe('Month');
    expect(spin[0]?.getAttribute('aria-valuenow')).toBe('3');
    expect(spin[0]?.getAttribute('aria-valuemax')).toBe('12');
    expect(root(el).querySelector('[role=group]')).not.toBeNull();
  });

  it('types a whole date, auto-advances, and commits when complete', async () => {
    const el = await make();
    const changes = events(el, 'war-value-change');
    await segType(el, '031420250930');
    expect(el.getValue()).toEqual(new Date('2025-03-14T09:30:00Z'));
    expect(changes.length).toBeGreaterThanOrEqual(1);
    expect(el.isComplete).toBe(true);
  });

  it('reports a partial entry and keeps it on blur when allowed', async () => {
    const el = await make((e) => {
      e.allowPartialOnBlur = true;
    });
    const partials = events(el, 'war-partial-change');
    await segType(el, '0314');
    expect(el.partialState).toMatchObject({ month: 3, day: 14, year: null });
    expect(partials.length).toBeGreaterThan(0);
    segments(el)[0]?.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    await el.updateComplete;
    expect(el.getValue()).toBeNull();
    expect(el.partialState['month']).toBe(3);
  });

  it('applies the invalid policy to an incomplete entry on blur', async () => {
    const el = await make((e) => {
      e.invalidOnBlur = 'revert';
      e.defaultValue = new Date('2025-03-14T09:05:00Z');
    });
    await segKey(el, 0, 'Backspace');
    expect(el.partialState['month']).toBeNull();
    segments(el)[0]?.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    await el.updateComplete;
    expect(segments(el)[0]?.textContent).toBe('03');
  });

  it('steps with arrows in wrap, clamp and roll modes', async () => {
    const run = async (mode: 'wrap' | 'clamp' | 'roll') => {
      const el = await make((e) => {
        e.segmentWrap = mode;
        e.defaultValue = new Date('2025-01-31T23:59:00Z');
      });
      await segKey(el, 4, 'ArrowUp');
      return el;
    };
    expect((await run('wrap')).getValue()).toEqual(
      new Date('2025-01-31T23:00:00Z'),
    );
    expect((await run('clamp')).getValue()).toEqual(
      new Date('2025-01-31T23:59:00Z'),
    );
    expect((await run('roll')).getValue()).toEqual(
      new Date('2025-02-01T00:00:00Z'),
    );
  });

  it('steps minutes by minuteStep and honours max when stepping', async () => {
    const el = await make((e) => {
      e.minuteStep = 15;
      e.max = new Date('2025-03-14T09:20:00Z');
      e.defaultValue = new Date('2025-03-14T09:00:00Z');
    });
    await segKey(el, 4, 'ArrowUp');
    expect((el.getValue() as Date).getUTCMinutes()).toBe(15);
    await segKey(el, 4, 'ArrowUp');
    expect((el.getValue() as Date).getUTCMinutes()).toBe(15);
  });

  it('navigates with arrows, never wraps, and Tab is one stop unless configured', async () => {
    const el = await make((e) => {
      e.defaultValue = new Date('2025-03-14T09:05:00Z');
    });
    expect(segments(el).filter((s) => s.tabIndex === 0)).toHaveLength(1);
    await segKey(el, 0, 'ArrowRight');
    expect(
      root(el)
        .querySelector('[part=segment][data-active]')
        ?.getAttribute('data-kind'),
    ).toBe('day');
    await segKey(el, 4, 'ArrowRight');
    expect(
      root(el)
        .querySelector('[part=segment][data-active]')
        ?.getAttribute('data-kind'),
    ).toBe('minute');
    el.tabNavigatesSegments = true;
    await el.updateComplete;
    expect(segments(el).every((s) => s.tabIndex === 0)).toBe(true);
    expect(el.focusSegment('year')).toBe(true);
    expect(el.activeSegment).toBe('year');
  });

  it('empties a segment then moves back, and clears everything with Ctrl+Backspace', async () => {
    const el = await make((e) => {
      e.defaultValue = new Date('2025-03-14T09:05:00Z');
    });
    await segKey(el, 1, 'Backspace');
    expect(el.partialState['day']).toBeNull();
    await segKey(el, 1, 'Backspace');
    expect(el.activeSegment).toBe('month');
    await segKey(el, 0, 'Backspace', { ctrlKey: true });
    expect(Object.values(el.partialState).every((v) => v === null)).toBe(true);
  });

  it('types am/pm in a 12-hour format', async () => {
    const el = await create((e) => {
      e.mode = 'time';
      e.format = 'hh:mm a';
      e.inputMode = 'segments';
      e.defaultValue = new Date('1970-01-01T09:30:00Z');
    });
    expect(segments(el).map((s) => s.textContent)).toEqual(['09', '30', 'AM']);
    el.focusSegment('period');
    await el.updateComplete;
    await segType(el, 'p');
    expect((el.getValue() as Date).getUTCHours()).toBe(21);
  });

  it('pastes a full value into the segments', async () => {
    const el = await make();
    expect(el.pasteText('2025-03-14 09:30')).toBe(true);
    await el.updateComplete;
    expect(segments(el).map((s) => s.textContent)).toEqual([
      '03',
      '14',
      '2025',
      '09',
      '30',
    ]);
  });
});
