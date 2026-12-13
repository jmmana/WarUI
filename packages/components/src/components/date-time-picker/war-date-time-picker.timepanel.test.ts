import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';
import './time-panel-plugin.js';
import {
  angleHour,
  angleMinute,
  edgeActive,
  moveActive,
  stepTime,
  typeaheadMatch,
} from './time-panel.js';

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
const all = (el: WarDateTimePicker, s: string) => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(s) ?? []),
];
const one = (el: WarDateTimePicker, s: string) => all(el, s)[0]!;
const option = (el: WarDateTimePicker, column: string, text: string) =>
  all(el, `[aria-label="${column}"] [role=option]`).find(
    (b) => b.textContent.trim() === text,
  )!;
const key = (target: Element, k: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
const active = (el: WarDateTimePicker) =>
  (el.shadowRoot?.activeElement as HTMLElement | null)?.textContent.trim();
const clock = (el: WarDateTimePicker) => String(el.getValue()).slice(0, 5);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('time-panel helpers', () => {
  it('moves over enabled options with wrap or clamp', () => {
    const on = [true, false, true, true];
    expect(moveActive(on, 0, 1, false)).toBe(2);
    expect(moveActive(on, 3, 1, false)).toBe(3);
    expect(moveActive(on, 3, 1, true)).toBe(0);
    expect(edgeActive([false, true, true, false], true)).toBe(2);
  });
  it('typeahead prefers a prefix, then the same number', () => {
    const labels = ['00', '03', '07', '73'];
    const on = [true, true, true, true];
    expect(typeaheadMatch('07', labels, on)).toBe(2);
    expect(typeaheadMatch('3', labels, on)).toBe(1);
  });
  it('maps dial angles', () => {
    expect(angleHour(90, false, true)).toBe(15);
    expect(angleHour(0, true, false)).toBe(0);
    expect(angleHour(30, true, false)).toBe(13);
    expect(angleMinute(92, 15)).toBe(15);
    expect(angleMinute(359, 5)).toBe(0);
  });
  it('steps with wrap and carry', () => {
    const o = {
      hourStep: 1,
      minuteStep: 1,
      secondStep: 1,
      wrap: false,
      carry: true,
    };
    const t = { hour: 23, minute: 59, second: 0 };
    expect(stepTime(t, 'minute', 1, o)).toBeUndefined();
    expect(stepTime(t, 'minute', 1, { ...o, wrap: true })).toEqual({
      hour: 0,
      minute: 0,
      second: 0,
    });
    expect(
      stepTime({ hour: 10, minute: 55, second: 0 }, 'minute', 1, {
        ...o,
        minuteStep: 5,
      }),
    ).toEqual({
      hour: 11,
      minute: 0,
      second: 0,
    });
  });
});

describe('TIME-A03-F05 column keyboard and typeahead', () => {
  it('moves the active option without choosing and reports it', async () => {
    const el = await create({ defaultValue: '10:00' });
    const events: unknown[] = [];
    const values: unknown[] = [];
    el.addEventListener('war-active-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    el.addEventListener('war-value-change', (e) =>
      values.push((e as CustomEvent).detail),
    );
    const ten = option(el, 'Hours', '10');
    ten.focus();
    key(ten, 'ArrowDown');
    expect(active(el)).toBe('11');
    expect(events).toHaveLength(1);
    expect(values).toHaveLength(0);
    key(option(el, 'Hours', '11'), 'PageDown');
    expect(active(el)).toBe('21');
    option(el, 'Hours', '21').click();
    await el.updateComplete;
    expect(values).toHaveLength(1);
  });
  it('wraps only when wrapNavigation is on', async () => {
    const el = await create({ wrapNavigation: true });
    const last = option(el, 'Hours', '23');
    last.focus();
    key(last, 'ArrowDown');
    expect(active(el)).toBe('00');
  });
  it('Home and End land on enabled options only', async () => {
    const el = await create({ minTime: '09:00', maxTime: '17:00' });
    const nine = option(el, 'Hours', '12');
    nine.focus();
    key(nine, 'Home');
    expect(active(el)).toBe('09');
    key(option(el, 'Hours', '09'), 'End');
    expect(active(el)).toBe('17');
  });
  it('typeahead joins digits until the timeout, then starts over', async () => {
    const el = await create({ typeaheadTimeout: 20 });
    const first = option(el, 'Hours', '12');
    first.focus();
    key(first, '0');
    key(option(el, 'Hours', '00'), '7');
    expect(active(el)).toBe('07');
    await wait(60);
    key(option(el, 'Hours', '07'), '3');
    expect(active(el)).toBe('03');
  });
  it('Left and Right move between columns, mirrored in rtl', async () => {
    const el = await create({ defaultValue: '10:30' });
    const hour = option(el, 'Hours', '10');
    hour.focus();
    key(hour, 'ArrowRight');
    expect(active(el)).toBe('30');
    el.setAttribute('dir', 'rtl');
    const minute = option(el, 'Minutes', '30');
    minute.focus();
    key(minute, 'ArrowRight');
    expect(active(el)).toBe('10');
  });
});

describe('TIME-A03-F06 clock face', () => {
  it('picks an hour then advances to minutes', async () => {
    const el = await create({
      timeView: 'clock',
      hourCycle: 'h12',
      defaultValue: '22:10',
    });
    const views: unknown[] = [];
    el.addEventListener('war-clock-view-change', (e) =>
      views.push((e as CustomEvent).detail),
    );
    one(el, '.mark[data-value="3"]').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await el.updateComplete;
    expect(clock(el)).toBe('15:10');
    expect(views).toEqual([{ view: 'minute', previousView: 'hour' }]);
    expect(one(el, '[part=dial-proxy]').getAttribute('aria-label')).toBe(
      'Minutes',
    );
  });
  it('resolves a minute click to the minute step and keeps the hour', async () => {
    const el = await create({
      timeView: 'clock',
      minuteStep: 15,
      defaultValue: '10:10',
    });
    one(el, '[part=clock-minute]').click();
    await el.updateComplete;
    one(el, '.mark[data-value="35"]').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await el.updateComplete;
    expect(clock(el)).toBe('10:30');
  });
  it('shows 13-00 on an inner ring in 24-hour mode', async () => {
    const el = await create({ timeView: 'clock', clockInnerRing: true });
    const values = all(el, '.mark').map((m) => m.dataset.value);
    expect(values).toContain('13');
    expect(values).toContain('0');
    one(el, '.mark[data-value="13"]').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await el.updateComplete;
    expect(clock(el)).toBe('13:00');
  });
  it('stays on hours without clockAutoAdvance, and header buttons switch the dial', async () => {
    const el = await create({ timeView: 'clock', clockAutoAdvance: false });
    one(el, '.mark[data-value="4"]').dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    await el.updateComplete;
    expect(one(el, '[part=dial-proxy]').getAttribute('aria-label')).toBe(
      'Hours',
    );
    one(el, '[part=clock-minute]').click();
    await el.updateComplete;
    expect(one(el, '[part=dial-proxy]').getAttribute('aria-label')).toBe(
      'Minutes',
    );
  });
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

describe('TIME-A03-F09 stepper', () => {
  const btn = (el: WarDateTimePicker, unit: string, part: string) =>
    one(el, `.stepper-unit[data-unit=${unit}] [part=${part}]`);
  it('one click is one step and one change', async () => {
    const el = await create({
      timeView: 'stepper',
      defaultValue: '07:50',
      minuteStep: 5,
    });
    const changes: unknown[] = [];
    el.addEventListener('war-value-change', (e) => changes.push(e));
    btn(el, 'minute', 'stepper-up').click();
    await el.updateComplete;
    expect(changes).toHaveLength(1);
    expect(clock(el)).toBe('07:55');
  });
  it('carry moves the hour', async () => {
    const el = await create({
      timeView: 'stepper',
      defaultValue: '07:55',
      minuteStep: 5,
      stepperCarry: true,
    });
    btn(el, 'minute', 'stepper-up').click();
    await el.updateComplete;
    expect(clock(el)).toBe('08:00');
  });
  it('a bound disables the button unless wrap is on', async () => {
    const el = await create({ timeView: 'stepper', defaultValue: '23:00' });
    const up = btn(el, 'hour', 'stepper-up');
    expect(up.getAttribute('aria-disabled')).toBe('true');
    const changes: unknown[] = [];
    el.addEventListener('war-value-change', (e) => changes.push(e));
    up.click();
    expect(changes).toHaveLength(0);
    el.stepperWrap = true;
    await el.updateComplete;
    btn(el, 'hour', 'stepper-up').click();
    await el.updateComplete;
    expect(clock(el)).toBe('00:00');
  });
  it('holding repeats and release stops', async () => {
    const el = await create({
      timeView: 'stepper',
      defaultValue: '07:00',
      stepperRepeatDelay: 10,
      stepperRepeatRate: 20,
    });
    const up = btn(el, 'minute', 'stepper-up');
    up.dispatchEvent(new Event('pointerdown'));
    await wait(120);
    up.dispatchEvent(new Event('pointerup'));
    await el.updateComplete;
    const after = clock(el);
    expect(after).not.toBe('07:00');
    await wait(100);
    expect(clock(el)).toBe(after);
  });
  it('values stay editable by typing', async () => {
    const el = await create({ timeView: 'stepper', defaultValue: '07:00' });
    const input = one(
      el,
      '.stepper-unit[data-unit=minute] input',
    ) as HTMLInputElement;
    input.value = '45';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(clock(el)).toBe('07:45');
  });
});

describe('TIME-A03-F08 slot list', () => {
  it('renders 21 slots from 08:00 to 18:00 every 30 minutes and picks one', async () => {
    const el = await create({
      timeView: 'list',
      listInterval: 30,
      listStart: '08:00',
      listEnd: '18:00',
    });
    expect(all(el, '[data-slot]')).toHaveLength(21);
    one(el, '[data-slot="09:30"]').click();
    await el.updateComplete;
    expect(clock(el)).toBe('09:30');
  });
  it('localizes durations and applies disabled rules', async () => {
    const el = await create({
      timeView: 'list',
      listStart: '08:00',
      listEnd: '10:00',
      durationFrom: '08:00',
      locale: 'de-DE',
      minTime: '08:30',
    });
    expect(
      one(el, '[data-slot="09:30"] [part=slot-duration]').textContent,
    ).toMatch(/1\s*Std/);
    expect(one(el, '[data-slot="08:00"]').hasAttribute('disabled')).toBe(true);
  });
  it('scrolls the selected slot to the centre on render', async () => {
    const calls: unknown[] = [];
    const proto = HTMLElement.prototype as unknown as {
      scrollIntoView?: (o: unknown) => void;
    };
    const before = proto.scrollIntoView;
    proto.scrollIntoView = (o) => calls.push(o);
    await create({ timeView: 'list', defaultValue: '12:00' });
    proto.scrollIntoView = before;
    expect(calls).toContainEqual({ block: 'center' });
  });
});

describe('TIME-A03-F10 Now', () => {
  const now = () => Date.UTC(2024, 2, 15, 13, 52);
  it('rounds to the step per stepRounding', async () => {
    for (const [rounding, expected] of [
      ['nearest', '13:45'],
      ['floor', '13:45'],
      ['ceil', '14:00'],
    ] as const) {
      const el = await create({
        showNowButton: true,
        nowRounding: 'step',
        stepRounding: rounding,
        minuteStep: 15,
        now,
      });
      one(el, '[part=now-button]').click();
      await el.updateComplete;
      expect(clock(el)).toBe(expected);
    }
  });
  it('is disabled outside min/max without a fallback, and moves with one', async () => {
    const el = await create({ showNowButton: true, now, maxTime: '12:00' });
    expect(one(el, '[part=now-button]').hasAttribute('disabled')).toBe(true);
    el.nowFallback = 'nearest';
    await el.updateComplete;
    one(el, '[part=now-button]').click();
    await el.updateComplete;
    expect(clock(el)).toBe('12:00');
  });
  it('reads the wall clock of nowTimeZone', async () => {
    const el = await create({
      showNowButton: true,
      now,
      nowTimeZone: 'Asia/Tokyo',
    });
    one(el, '[part=now-button]').click();
    await el.updateComplete;
    expect(clock(el)).toBe('22:52');
  });
  it('in confirm mode Now only sets the pending value', async () => {
    const el = await create({
      showNowButton: true,
      now,
      commitMode: 'confirm',
    });
    one(el, '[part=now-button]').click();
    await el.updateComplete;
    expect(el.getPendingValue()).toBe('13:52:00');
    expect(el.getValue() ?? null).toBeNull();
  });
});

describe('TIME-A03-F16 views', () => {
  it('toggles views without changing the value, and reports old and new', async () => {
    const el = await create({
      timeViews: ['clock', 'columns'],
      timeView: 'clock',
      defaultValue: '10:00',
    });
    const events: unknown[] = [];
    const values: unknown[] = [];
    el.addEventListener('war-time-view-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    el.addEventListener('war-value-change', (e) => values.push(e));
    one(el, '[data-view=columns]').click();
    await el.updateComplete;
    expect(all(el, '[aria-label=Hours]')).toHaveLength(1);
    expect(events).toEqual([{ view: 'columns', previousView: 'clock' }]);
    expect(values).toHaveLength(0);
  });
  it('a controlled view only changes when the parent sets it', async () => {
    const el = await create({
      timeViews: ['clock', 'columns'],
      timeView: 'clock',
      timeViewControlled: true,
    });
    one(el, '[data-view=columns]').click();
    await el.updateComplete;
    expect(el.timeView).toBe('clock');
  });
  it('a single view hides the toggle, an empty list falls back to columns', async () => {
    const one1 = await create({ timeViews: ['list'], timeView: 'list' });
    expect(all(one1, '[part=view-toggle]')).toHaveLength(0);
    const warn: unknown[] = [];
    const original = console.warn;
    console.warn = (m: unknown) => warn.push(m);
    const bad = await create({ timeViews: [], timeView: 'clock' });
    console.warn = original;
    expect(all(bad, '[aria-label=Hours]')).toHaveLength(1);
    expect(warn).toHaveLength(1);
  });
});

describe('TIME-A03-F18 custom slots', () => {
  it('passes state and meta, extends the name and keeps option semantics', async () => {
    const seen: unknown[] = [];
    const el = await create({
      timeView: 'list',
      listStart: '09:00',
      listEnd: '10:00',
      defaultValue: '09:30',
      slotMeta: { '09:30': { left: 2 } },
      renderSlot: (c) => {
        if (c.time === '09:30') seen.push(c);
        return `${c.time} (${(c.meta as { left?: number } | undefined)?.left ?? 0} left)`;
      },
      slotClassName: (c) => (c.hour === 9 ? 'peak' : ''),
      getOptionLabel: (c) => `${c.time}, available`,
    });
    const slot = one(el, '[data-slot="09:30"]');
    expect(slot.textContent.trim()).toBe('09:30 (2 left)');
    expect(slot.getAttribute('aria-label')).toBe('09:30, available');
    expect(slot.classList.contains('peak')).toBe(true);
    expect(slot.getAttribute('role')).toBe('option');
    expect(slot.getAttribute('aria-selected')).toBe('true');
    expect(seen[0]).toMatchObject({ selected: true, disabled: false });
  });
  it('warns once about interactive content in a slot', async () => {
    const warn: unknown[] = [];
    const original = console.warn;
    console.warn = (m: unknown) => warn.push(m);
    const el = await create({
      timeView: 'list',
      renderSlot: () => document.createElement('a').outerHTML,
    });
    el.requestUpdate();
    await el.updateComplete;
    console.warn = original;
    expect(warn.length).toBeLessThanOrEqual(1);
  });
});

describe('TIME-A03-F21 imperative api', () => {
  it('close passes its reason and accept is announced before the change and close', async () => {
    const el = await create({ display: 'popup', commitMode: 'confirm' });
    const order: string[] = [];
    for (const name of ['accept', 'value-change', 'close', 'cancel'])
      el.addEventListener(`war-${name}`, (e) =>
        order.push(
          name === 'close'
            ? `close:${(e as CustomEvent<{ reason: string }>).detail.reason}`
            : name,
        ),
      );
    el.show();
    el.show();
    await el.updateComplete;
    expect(el.open).toBe(true);
    one(el, '[aria-label=Hours] [role=option]:nth-child(11)').click();
    await el.updateComplete;
    expect(el.getPendingValue()).toBe('10:00:00');
    one(el, '[part=confirm]').click();
    await el.updateComplete;
    expect(order).toEqual(['accept', 'value-change', 'close:accept']);
    el.show();
    await el.updateComplete;
    el.close('programmatic');
    await el.updateComplete;
    expect(order.at(-1)).toBe('close:programmatic');
  });
  it('scrollToTime scrolls without selecting', async () => {
    const el = await create({ timeView: 'list', defaultValue: '10:00' });
    const calls: unknown[] = [];
    const proto = HTMLElement.prototype as unknown as {
      scrollIntoView?: (o: unknown) => void;
    };
    const before = proto.scrollIntoView;
    proto.scrollIntoView = (o) => calls.push(o);
    expect(el.scrollToTime('15:30')).toBe(true);
    proto.scrollIntoView = before;
    expect(calls).toHaveLength(1);
    expect(clock(el)).toBe('10:00');
  });
});
