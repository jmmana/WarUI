import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function create(
  props: Partial<WarDateTimePicker> = {},
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    timeZone: 'UTC',
    mode: 'date',
    valueType: 'iso',
    isoFormat: 'date',
    label: 'Due date',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const part = <T extends HTMLElement = HTMLElement>(
  el: WarDateTimePicker,
  selector: string,
): T => {
  const node = el.shadowRoot?.querySelector<T>(selector);
  if (!node) throw new Error(`missing ${selector}`);
  return node;
};
const day = (el: WarDateTimePicker, name: string): HTMLButtonElement =>
  part<HTMLButtonElement>(el, `[data-cell][aria-label*="${name}"]`);
const stops = (el: WarDateTimePicker) =>
  el.shadowRoot?.querySelectorAll('[data-cell][tabindex="0"]') ?? [];
const focused = (el: WarDateTimePicker): string =>
  el.shadowRoot?.activeElement?.getAttribute('aria-label') ?? '';

async function open(el: WarDateTimePicker): Promise<void> {
  part<HTMLButtonElement>(el, '[part=trigger]').click();
  await el.updateComplete;
}
async function press(el: WarDateTimePicker, key: string): Promise<void> {
  el.shadowRoot?.activeElement?.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
  await el.updateComplete;
}
async function type(el: WarDateTimePicker, text: string): Promise<void> {
  const input = part<HTMLInputElement>(el, '[part=input]');
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  await el.updateComplete;
}

afterEach(() => document.body.replaceChildren());

describe('war-date-time-picker minimum set', () => {
  it('DATE-A08-F01 disables days before min', async () => {
    const el = await create({ value: '2024-03-15', min: '2024-03-10' });
    await open(el);
    expect(day(el, 'March 9, 2024').disabled).toBe(true);
    expect(day(el, 'March 10, 2024').disabled).toBe(false);
  });

  it('DATE-A08-F02 disables days after max', async () => {
    const el = await create({ value: '2024-03-15', max: '2024-03-20' });
    await open(el);
    expect(day(el, 'March 21, 2024').disabled).toBe(true);
    expect(day(el, 'March 20, 2024').disabled).toBe(false);
  });

  it('DATE-A08-F03 keeps keyboard focus inside the window', async () => {
    const el = await create({
      value: '2024-03-12',
      min: '2024-03-10',
      max: '2024-03-14',
    });
    await open(el);
    await press(el, 'ArrowDown');
    expect(focused(el)).toContain('March 14, 2024');
    await press(el, 'PageUp');
    expect(focused(el)).toContain('March 10, 2024');
  });

  it('DATE-A08-F14 marks typed values outside the range invalid', async () => {
    const el = await create({
      min: '2024-03-10',
      max: '2024-03-20',
      outOfRange: 'reject',
    });
    let violations = 0;
    el.addEventListener('war-range-violation', () => violations++);
    await type(el, '2024-04-01');
    expect(violations).toBeGreaterThan(0);
    expect(part(el, '[part=input]').getAttribute('aria-invalid')).toBe('true');
  });

  it('DATE-A15-F01 moves by day and week with the arrows', async () => {
    const el = await create({ value: '2024-03-15' });
    await open(el);
    expect(focused(el)).toContain('March 15, 2024');
    await press(el, 'ArrowRight');
    expect(focused(el)).toContain('March 16, 2024');
    await press(el, 'ArrowDown');
    expect(focused(el)).toContain('March 23, 2024');
  });

  it('DATE-A15-F02 exposes exactly one tab stop', async () => {
    const el = await create({ value: '2024-03-15', max: '2024-03-01' });
    await open(el);
    expect(stops(el)).toHaveLength(1);
    expect((stops(el)[0] as HTMLButtonElement).disabled).toBe(false);
  });

  it('DATE-A15-F03 selects the focused date with a native button', async () => {
    const el = await create({ defaultValue: '2024-03-15' });
    await open(el);
    await press(el, 'ArrowRight');
    const cell = el.shadowRoot?.activeElement as HTMLButtonElement;
    // Enter and Space activate a native button as a click.
    expect(cell.tagName).toBe('BUTTON');
    cell.click();
    await el.updateComplete;
    expect(el.getValue()).toBe('2024-03-16');
  });

  it('DATE-A15-F04 closes on Escape and focuses the trigger', async () => {
    const el = await create({ value: '2024-03-15' });
    await open(el);
    await press(el, 'Escape');
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.shadowRoot?.activeElement?.getAttribute('part')).toBe('trigger');
  });

  it('DATE-A16-F01 names and describes the input', async () => {
    const el = await create({ description: 'Business days only' });
    const input = part(el, '[part=input]');
    expect(input.getAttribute('aria-label')).toBe('Due date');
    expect(input.getAttribute('aria-describedby')).toBe(
      part(el, '[part=description]').id,
    );
    el.invalid = true;
    await el.updateComplete;
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('DATE-A16-F02 describes the trigger state', async () => {
    const el = await create({ value: '2024-03-15' });
    const trigger = part(el, '[part=trigger]');
    expect(trigger.getAttribute('aria-label')).toBe(
      'Open calendar, 2024-03-15',
    );
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await open(el);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('DATE-A16-F03 labels the dialog even without a label', async () => {
    const el = await create({ label: '' });
    const dialog = part(el, '[part=popup]');
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-label')).toBe('Choose date');
  });

  it('DATE-A16-F05 gives day cells full date names', async () => {
    const el = await create({ value: '2024-03-15' });
    await open(el);
    expect(day(el, 'March 15, 2024').getAttribute('aria-label')).toBe(
      'Friday, March 15, 2024',
    );
  });

  it('DATE-A18-F02 takes every color from theme tokens', () => {
    const css = [WarDateTimePicker.styles].flat(4).map(String).join('');
    expect(css).toContain('var(--war-color-surface)');
    expect(css).toContain('var(--war-color-border)');
  });

  it('DATE-A25-F02 supports controlled and uncontrolled values', async () => {
    const free = await create({ defaultValue: '2024-03-15' });
    await type(free, '2024-03-18');
    expect(free.getValue()).toBe('2024-03-18');
    const held = await create({ value: '2024-03-15' });
    held.value = '2024-03-19';
    await held.updateComplete;
    expect(held.getValue()).toBe('2024-03-19');
  });
});
