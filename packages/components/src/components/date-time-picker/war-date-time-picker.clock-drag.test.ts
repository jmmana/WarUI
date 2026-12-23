import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';
import './time-panel-plugin.js';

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
    label: 'Time',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const one = (el: WarDateTimePicker, s: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(s)!;
const clock = (el: WarDateTimePicker) => String(el.getValue()).slice(0, 5);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('TIME-A03-F07 clock drag', () => {
  const rect = {
    left: 0,
    top: 0,
    width: 200,
    height: 200,
    right: 200,
    bottom: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  };
  const pointer = (type: string, x: number, y: number) =>
    Object.assign(new Event(type, { bubbles: true }), {
      clientX: x,
      clientY: y,
      pointerId: 1,
    });
  it('previews while dragging and commits once on release', async () => {
    const el = await create({
      timeView: 'clock',
      minuteStep: 5,
      defaultValue: '10:00',
    });
    one(el, '[part=clock-minute]').click();
    await el.updateComplete;
    const dial = one(el, '[part=dial]');
    dial.getBoundingClientRect = () => rect;
    const changes: unknown[] = [];
    const log: string[] = [];
    el.addEventListener('war-value-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    el.addEventListener('war-drag-start', () => log.push('start'));
    el.addEventListener('war-drag-end', () => log.push('end'));
    dial.dispatchEvent(pointer('pointerdown', 100, 0));
    dial.dispatchEvent(pointer('pointermove', 200, 100));
    await el.updateComplete;
    expect(changes).toHaveLength(0);
    expect(one(el, '[part=clock-minute]').textContent.trim()).toBe('15');
    dial.dispatchEvent(pointer('pointermove', 100, 200));
    dial.dispatchEvent(pointer('pointerup', 100, 200));
    await el.updateComplete;
    expect(changes).toHaveLength(1);
    expect(clock(el)).toBe('10:30');
    expect(log).toEqual(['start', 'end']);
  });
  it('pointerCommit="click" keeps a drag as a preview until the click', async () => {
    const el = await create({
      timeView: 'clock',
      pointerCommit: 'click',
      defaultValue: '10:00',
    });
    const dial = one(el, '[part=dial]');
    dial.getBoundingClientRect = () => rect;
    const drag = () => {
      dial.dispatchEvent(pointer('pointerdown', 100, 0));
      dial.dispatchEvent(pointer('pointermove', 200, 100));
      dial.dispatchEvent(pointer('pointerup', 200, 100));
    };
    const click = () =>
      dial.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    drag();
    await el.updateComplete;
    expect(clock(el)).toBe('10:00');
    // A release with no click is dropped when the next gesture starts.
    dial.dispatchEvent(pointer('pointerdown', 100, 0));
    dial.dispatchEvent(pointer('pointerup', 100, 0));
    click();
    await el.updateComplete;
    expect(clock(el)).toBe('10:00');
    drag();
    click();
    await el.updateComplete;
    expect(clock(el)).toBe('03:00');
  });
  it('clockDrag=false ignores drags but clicks still work', async () => {
    const el = await create({
      timeView: 'clock',
      clockDrag: false,
      defaultValue: '10:00',
    });
    const dial = one(el, '[part=dial]');
    dial.getBoundingClientRect = () => rect;
    dial.dispatchEvent(pointer('pointerdown', 100, 0));
    dial.dispatchEvent(pointer('pointermove', 200, 100));
    dial.dispatchEvent(pointer('pointerup', 200, 100));
    await el.updateComplete;
    expect(clock(el)).toBe('10:00');
    one(el, '.mark[data-value="2"]').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await el.updateComplete;
    expect(clock(el)).toBe('02:00');
  });
});
