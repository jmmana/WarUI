import { afterEach, expect, test } from 'vitest';
import {
  openExample,
  resetDom,
  type Example_ as C,
} from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(resetDom);
warmUpExample(() => openExample(Object.keys(checks)[0]!));

type Check = (c: C) => Promise<void> | void;

const checks: Record<string, Check> = {
  'DATE-A25-F01': async (c) => {
    await c.type('2024-03-15 11:30');
    expect(c.log()).toContain('value-change');
    expect(c.log()).toContain('11:30');
  },
  'DATE-A25-F02': async (c) => {
    await c.button('Type 12:00');
    expect(c.log()).toContain('value-input');
    expect(c.log()).toContain('value-change');
  },
  'DATE-A25-F04': async (c) => {
    await c.button('Open');
    expect(c.log()).toContain('"open":true');
    await c.button('Close');
    expect(c.log()).toContain('"reason":"button"');
    expect(c.log()).toContain('"open":false');
  },
  'DATE-A25-F06': async (c) => {
    await c.button('Month view');
    expect(c.log()).toContain('"view":"month"');
    expect(c.log()).toContain('"previousView":"day"');
  },
  'DATE-A25-F07': async (c) => {
    await c.button('Go to June 2025');
    expect(c.log()).toContain('2025-06');
  },
  'DATE-A25-F08': async (c) => {
    await c.button('Type 2024-04-01');
    expect(c.log()).toContain('"reason":"out-of-range"');
    expect(c.log()).toContain('"bound":"max"');
  },
  'DATE-A25-F10': async (c) => {
    await c.button('Type 09:00');
    expect(c.log()).toMatch(/value-change source=user depth=0/);
  },
  'DATE-A25-F11': async (c) => {
    await c.button('Set property');
    expect(c.log()).not.toContain('value-change');
    await c.button('Clear()');
    expect(c.log()).toContain('"source":"clear"');
    await c.button('Type 08:00');
    expect(c.log()).toContain('"source":"typing"');
  },
  'DATE-A25-F12': async (c) => {
    await c.button('show()');
    expect(c.note('isOpen')).toBe('isOpen: true');
    await c.button('hide()');
    expect(c.note('isOpen')).toBe('isOpen: false');
  },
  'DATE-A25-F13': async (c) => {
    await c.button('focus input');
    expect(c.log()).toContain('input: true');
    await c.button('focus today');
    expect(c.log()).toContain('today:');
  },
  'DATE-A25-F14': async (c) => {
    await c.button('clear()');
    expect(c.log()).toContain('"value":null');
    expect(c.input()).toBe('');
  },
  'DATE-A25-F15': async (c) => {
    await c.button('setView month');
    expect(c.log()).toContain('month: true');
    expect(c.note('getView')).toBe('getView: month');
    await c.button('setView decade');
    expect(c.log()).toContain('decade: false');
  },
  'DATE-A25-F16': async (c) => {
    await c.button('Clamped: 2025-01');
    expect(c.log()).toContain('2024-06');
    await c.button('Free: 2025-01');
    expect(c.log()).toContain('2025-01');
  },
  'DATE-A25-F17': async (c) => {
    await c.button('validate()');
    expect(c.note('Result')).toContain('"valid":false');
    expect(c.note('Result')).toContain('valueMissing');
    await c.button('validate({ reveal })');
    expect(c.el.touched).toBe(true);
  },
  'DATE-A25-F18': async (c) => {
    await c.button('Open');
    expect(c.note('isOpen')).toBe('isOpen: true');
    await c.button('Toggle guard');
    await c.button('Close');
    expect(c.note('isOpen')).toBe('isOpen: true');
    await c.button('Toggle guard');
    await c.button('Close');
    expect(c.note('isOpen')).toBe('isOpen: false');
    await c.button('Toggle guard');
    await c.button('Open');
    expect(c.note('isOpen')).toBe('isOpen: false');
  },
  'DATE-A25-F22': async (c) => {
    await c.button('Type 07:00');
    const first = c.log();
    expect(first).toContain('once handler');
    expect(first).toContain('abortable handler');
    await c.button('Unsubscribe');
    await c.button('Abort');
    await c.button('Type 06:00');
    expect(c.log()).not.toContain('06:00 handler');
    expect(c.log().match(/once handler/g)).toHaveLength(1);
    expect(c.log().match(/value-change handler/g)).toHaveLength(1);
    expect(c.log().match(/abortable handler/g)).toHaveLength(1);
  },
  'DATE-A25-F23': async (c) => {
    await c.button('Type 05:00');
    expect(c.note('Order')).toMatch(/value-input.*value-change/);
  },
  'DATE-A25-F24': async (c) => {
    await c.button('Type 04:00');
    expect(c.log()).toMatch(/view-change depth=1/);
    expect(c.el.getView()).toBe('month');
  },
  'DATE-A25-F25': async (c) => {
    await c.button('Type next day');
    expect(c.log()).toContain('rejected');
    expect(c.el.value).toBe('2024-03-15T10:00:00Z');
    await c.button('Type same day 09:00');
    expect(c.log()).toContain('accepted');
  },
  'DATE-A25-F26': (c) => {
    expect(c.note('Events')).toContain('value-change');
    expect(c.note('Events')).toContain('before-close');
  },
  'DATE-A25-F27': async (c) => {
    await c.button('Disable');
    await c.button('show()');
    expect(c.note('isOpen')).toBe('isOpen: false');
    await c.button('Enable');
    await c.button('show()');
    expect(c.note('isOpen')).toBe('isOpen: true');
  },
};

test.each(Object.entries(checks))('%s', async (id, check) => {
  await check(await openExample(id));
});
