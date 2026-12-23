import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';
import { registerWarDateTimePickerTimePanel } from './time-panel-plugin.js';
import { angleHour } from './time-panel.js';

registerWarDateTimePickerTimePanel();

async function create(props: Partial<WarDateTimePicker> = {}) {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    timeZone: 'UTC',
    mode: 'time',
    valueType: 'plain-time',
    hourCycle: 'h23',
    display: 'inline',
    timeView: 'clock',
    clockInnerRing: true,
    clockInnerHours: '12-23',
    clockAccessibleMode: 'slider',
    defaultValue: '03:00',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const one = (el: WarDateTimePicker, s: string) => el.shadowRoot!.querySelector<HTMLElement>(s)!;
const press = (el: WarDateTimePicker, key: string) =>
  one(el, '[part=dial-proxy]').dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );
const time = (el: WarDateTimePicker) => String(el.getValue()).slice(0, 5);

afterEach(() => document.body.replaceChildren());

describe('split 24-hour clock dial', () => {
  it('reads 0 to 11 outside and 12 to 23 inside', () => {
    expect(angleHour(0, false, true, true)).toBe(0);
    expect(angleHour(90, false, true, true)).toBe(3);
    expect(angleHour(0, true, false, true)).toBe(12);
    expect(angleHour(90, true, false, true)).toBe(15);
  });

  it('draws 12 to 23 on the inner ring and keeps the hour tapped', async () => {
    const el = await create({ defaultValue: '14:00' });
    const inner = [...el.shadowRoot!.querySelectorAll<SVGGElement>('.mark')].filter(
      (mark) => Number(mark.dataset.value) >= 12,
    );
    expect(inner.map((mark) => Number(mark.dataset.value)).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 12 }, (_, i) => i + 12),
    );
    one(el, '.mark[data-value="3"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(time(el)).toBe('03:00');
  });

  it('says the hour as a clock time and Enter goes on to the minutes', async () => {
    const el = await create({ clockAutoAdvance: false });
    expect(one(el, '[part=dial-proxy]').getAttribute('role')).toBe('slider');
    expect(one(el, '[part=dial-proxy]').getAttribute('aria-valuetext')).toBe("3 o'clock");
    press(el, 'ArrowRight');
    await el.updateComplete;
    expect(time(el)).toBe('04:00');
    press(el, 'Enter');
    await el.updateComplete;
    expect(one(el, '[part=dial-proxy]').getAttribute('aria-label')).toBe('Minutes');
  });

  it('mutes a disabled hour and does not select it', async () => {
    const el = await create({ minTime: '09:00' });
    const mark = one(el, '.mark[data-value="4"]');
    expect(mark.hasAttribute('data-disabled')).toBe(true);
    mark.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
    expect(time(el)).toBe('03:00');
  });

  it('keeps the selection when the pointer crosses the centre', async () => {
    const el = await create();
    const dial = one(el, '.dial');
    dial.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200 }) as DOMRect;
    for (const type of ['pointerdown', 'pointermove', 'pointerup'])
      dial.dispatchEvent(new MouseEvent(type, { clientX: 100, clientY: 100, bubbles: true }));
    await el.updateComplete;
    expect(time(el)).toBe('03:00');
  });
});
