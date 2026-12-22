import { afterEach, expect, test } from 'vitest';
import { timeDemos9, rangeOf, endOf } from './time-demos-9.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos9)[0]!));
type X = Awaited<ReturnType<typeof open>>;
const slots = (el: Element | undefined) => [
  ...(el?.shadowRoot?.querySelectorAll<HTMLElement>('[data-slot]') ?? []),
];
const off = (el: Element | undefined) =>
  slots(el)
    .filter((s) => s.hasAttribute('disabled'))
    .map((s) => s.dataset['slot']!);
const value = (x: X) => rangeOf(x.el).getValue();

test('every example mounts a picker in time mode with a range controller', async () => {
  for (const id of Object.keys(timeDemos9)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(rangeOf(el), id).toBeDefined();
    target.remove();
  }
});

test('F01 builds a range and reports nulls while incomplete', async () => {
  const x = await open('TIME-A06-F01');
  await x.button('Start = 09:00');
  expect(value(x)).toMatchObject({ start: '09:00', end: null });
  await x.button('End = 10:00');
  expect(value(x)).toMatchObject({ start: '09:00', end: '10:00' });
  await x.button('Clear');
  expect(value(x)).toMatchObject({ start: null, end: null });
});

test('F02 disables ends before the start', async () => {
  const x = await open('TIME-A06-F02');
  await endOf(x.el)!.updateComplete;
  expect(off(endOf(x.el))).toContain('13:00');
  await x.button('End = 13:00');
  expect(value(x).end).toBeNull();
  expect(x.log()).toContain('endBeforeStart');
});

test('F03 keeps both lists inside the window', async () => {
  const x = await open('TIME-A06-F03');
  expect(off(x.el)).toContain('07:30');
  expect(off(x.el)).toContain('18:30');
  await x.button('End = 19:00');
  expect(value(x).end).toBeNull();
});

test('F04 / F05 enforce the duration band', async () => {
  const a = await open('TIME-A06-F04');
  expect(off(endOf(a.el))).toContain('10:30');
  await a.button('End = 10:30');
  expect(a.log()).toContain('belowMinDuration');
  const b = await open('TIME-A06-F05');
  expect(off(endOf(b.el))).toContain('13:30');
  await b.button('End = 12:00');
  expect(value(b).end).toBe('12:00');
  await b.button('maxDuration = 60');
  expect(value(b).end).toBeNull();
});

test('F06 shows the duration only for a complete range', async () => {
  const x = await open('TIME-A06-F06');
  expect(rangeOf(x.el).durationText()).not.toBe('');
  await x.button('Clear end');
  expect(rangeOf(x.el).durationText()).toBe('');
});

test('F07 changes the format', async () => {
  const x = await open('TIME-A06-F07');
  const short = rangeOf(x.el).durationText();
  await x.button('durationFormat = iso');
  expect(rangeOf(x.el).durationText()).toBe('PT1H30M');
  expect(short).not.toBe('PT1H30M');
});

test('F08 fills and keeps the duration', async () => {
  const x = await open('TIME-A06-F08');
  await x.button('Start = 09:00');
  await endOf(x.el)!.updateComplete;
  expect(value(x).end).toBe('09:45');
  await x.button('Start = 10:00');
  expect(value(x).end).toBe('10:45');
  await x.button('Start = 17:30');
  expect(value(x).end).toBeNull();
});

test('F09 allows an overnight range', async () => {
  const x = await open('TIME-A06-F09');
  expect(value(x)).toMatchObject({
    start: '22:00',
    end: '06:00',
    endDayOffset: 1,
  });
  expect(rangeOf(x.el).getDuration()).toBe(480);
});

test('F10 swaps a reversed range', async () => {
  const x = await open('TIME-A06-F10');
  await x.button('Start 11:00, end 09:00');
  expect(value(x)).toMatchObject({ start: '09:00', end: '11:00' });
  expect(x.log()).toContain('range-swap');
});

test('F11 applies a preset in one change', async () => {
  const x = await open('TIME-A06-F11');
  const buttons = [...x.target.querySelectorAll('button')].filter((b) =>
    /Morning/.test(b.textContent),
  );
  buttons[0]!.click();
  expect(value(x)).toMatchObject({ start: '06:00', end: '12:00' });
  expect(x.log()).toContain('preset-select');
});

test('F12 resolves dynamic presets from now', async () => {
  const x = await open('TIME-A06-F12');
  const pick = () =>
    [...x.target.querySelectorAll('button')].find((b) =>
      /Next 2 hours/.test(b.textContent),
    )!;
  pick().click();
  expect(value(x)).toMatchObject({ start: '09:30', end: '11:30' });
  await x.button('now = 15:40');
  pick().click();
  expect(value(x)).toMatchObject({ start: '16:00', end: '18:00' });
});

test('F13 toggles times and renders removable chips', async () => {
  const x = await open('TIME-A06-F13');
  await x.button('Add 12:00');
  expect(rangeOf(x.el).getValues()).toEqual(['08:00', '12:00', '20:00']);
  expect(x.target.querySelectorAll('[data-chip]')).toHaveLength(3);
  expect(
    x.target
      .querySelector('[data-chip="08:00"] button')!
      .getAttribute('aria-label'),
  ).toBe('Remove 08:00');
  await x.button('Remove 08:00');
  expect(rangeOf(x.el).getValues()).toEqual(['12:00', '20:00']);
});

test('F14 applies spacing and limits', async () => {
  const x = await open('TIME-A06-F14');
  await x.button('Add 07:00');
  expect(rangeOf(x.el).getValues()).not.toContain('07:00');
  expect(rangeOf(x.el).reasonFor('07:00')).toBeDefined();
  await x.button('Add 18:00');
  expect(rangeOf(x.el).getValues()).toContain('18:00');
  expect(rangeOf(x.el).belowMinSelections).toBe(false);
});

test('F15 marks the options between the ends', async () => {
  const x = await open('TIME-A06-F15');
  const marks = slots(endOf(x.el)).map((s) => s.dataset['range']);
  expect(marks.some((m) => m === 'in')).toBe(true);
});

test('F16 shortcuts shift and stop at the bound', async () => {
  const x = await open('TIME-A06-F16');
  await x.button('Alt+ArrowRight');
  expect(value(x)).toMatchObject({ start: '09:30', end: '10:30' });
  await x.button('Alt+ArrowRight');
  await x.button('Alt+ArrowRight');
  await x.button('Alt+ArrowRight');
  expect(value(x).end).toBe('12:00');
  await x.button('Alt+Backspace');
  expect(value(x).start).toBeNull();
});

test('F17 announces through one live region', async () => {
  const x = await open('TIME-A06-F17');
  await x.button('Start 09:00 + End 10:30');
  await new Promise((r) => setTimeout(r, 400));
  expect(document.querySelectorAll('[part=range-live]')).toHaveLength(1);
  expect(
    document.querySelector('[part=range-live]')!.textContent.length,
  ).toBeGreaterThan(0);
});

test('F18 reports validity and serializes', async () => {
  const x = await open('TIME-A06-F18');
  expect(rangeOf(x.el).validity().valid).toBe(true);
  await x.button('Clear end');
  expect(rangeOf(x.el).validity().endMissing).toBe(true);
  await x.button('Reset');
  expect(rangeOf(x.el).serialize('fields')).toEqual([
    ['from', '09:00'],
    ['to', '09:30'],
  ]);
});

test('F19 blocks endpoints and spans', async () => {
  const x = await open('TIME-A06-F19');
  expect(off(endOf(x.el))).toContain('14:00');
  expect(off(endOf(x.el))).not.toContain('12:00');
  await x.button('End = 14:00');
  expect(value(x).end).toBeNull();
  await x.button('End = 12:00');
  expect(value(x).end).toBe('12:00');
});

test('F20 returns result objects', async () => {
  const x = await open('TIME-A06-F20');
  await x.button('setRange 09:00-11:00');
  expect(value(x)).toMatchObject({ start: '09:00', end: '11:00' });
  await x.button('setRange 05:00-07:00 (invalid)');
  expect(value(x).start).toBe('09:00');
  await x.button('shiftRange +30');
  expect(value(x).start).toBe('09:30');
  await x.button('addTime (wrong mode)');
  expect(x.log()).toContain('modeMismatch');
});
