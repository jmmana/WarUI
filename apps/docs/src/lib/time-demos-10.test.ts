import { afterEach, expect, test } from 'vitest';
import { timeDemos10 } from './time-demos-10.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos10)[0]!));

test('every example mounts a picker in time mode', async () => {
  for (const id of Object.keys(timeDemos10)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    target.remove();
  }
});

test('F02 segments are spinbuttons with a spoken value', async () => {
  const x = await open('TIME-A07-F02');
  const spins = x.all('[role=spinbutton]');
  expect(spins.length).toBe(2);
  expect(spins.map((s) => s.getAttribute('aria-valuetext'))).toEqual([
    '10 hours',
    '30 minutes',
  ]);
});

test('F05 the popup is a listbox', async () => {
  const x = await open('TIME-A07-F05');
  expect(x.$('[part=popup]').getAttribute('role')).toBe('listbox');
});

test('F06 the popup is a named dialog with actions', async () => {
  const x = await open('TIME-A07-F06');
  const popup = x.$('[part=popup]');
  expect(popup.getAttribute('role')).toBe('dialog');
  expect(popup.getAttribute('aria-modal')).toBe('true');
  expect(x.$('[part=dialog-title]').textContent).toBe('Choose a time');
  expect(popup.getAttribute('aria-labelledby')).toBe(
    x.$('[part=dialog-title]').id,
  );
});

test('F08 the clock exposes one keyboard proxy and switches unit', async () => {
  const x = await open('TIME-A07-F08');
  expect(x.all('[part=dial-proxy]').length).toBe(1);
  expect(x.$('[part=dial]').getAttribute('aria-hidden')).toBe('true');
  await x.button('clockView = minute');
  expect(x.el.clockView).toBe('minute');
  expect(x.$('[part=dial-proxy]').getAttribute('aria-label')).toBe('Minutes');
});

test('F09 the clock has a single labelled slider and a text alternative', async () => {
  const x = await open('TIME-A07-F09');
  const proxy = x.$('[part=dial-proxy]');
  expect(proxy.getAttribute('role')).toBe('slider');
  expect(proxy.getAttribute('aria-label')).toBe('Meeting time: Hours');
  x.$('[part=input-mode-toggle]').click();
  await x.settle();
  expect(x.el.clockInputMode).toBe('text');
  expect(x.log()).toContain('input-mode-change');
});

test('F14 focus ring and scroll padding are applied', async () => {
  const x = await open('TIME-A07-F14');
  expect(x.el.focusRingWidth).toBe(3);
  expect(x.el.scrollPadding).toBe(24);
  expect(x.el.popupCollision).toBe('flip');
});

test('F15 high contrast reflects and forced colors can be disabled', async () => {
  const x = await open('TIME-A07-F15');
  expect(x.el.hasAttribute('high-contrast-theme')).toBe(true);
  await x.button('forcedColorsAdjust = none');
  expect(x.el.getAttribute('forced-colors-adjust')).toBe('none');
});

test('F16 marks the current slot and reflects state indicators', async () => {
  const x = await open('TIME-A07-F16');
  expect(x.el.hasAttribute('state-indicators')).toBe(true);
  expect(x.all('[role=option][data-current]').length).toBe(1);
  expect(x.$('[role=option][data-current]').dataset['slot']).toBe('10:00');
});

test('F18 target size and hit radius are configurable', async () => {
  const x = await open('TIME-A07-F18');
  expect(x.el.targetSize).toBe(44);
  await x.button('targetSize = 48');
  expect(x.el.targetSize).toBe(48);
  expect(x.el.dialHitRadius).toBe(9);
});

test('F19 steppers replace dragging and commit mode switches', async () => {
  const x = await open('TIME-A07-F19');
  expect(x.all('[part=stepper-up]').length).toBeGreaterThan(0);
  await x.button('pointerCommit = click');
  expect(x.el.pointerCommit).toBe('click');
});

test('F20 layout follows popupLayout', async () => {
  const x = await open('TIME-A07-F20');
  expect(x.el.dataset['layout']).toBe('anchored');
  await x.button('popupLayout = sheet');
  expect(x.el.dataset['layout']).toBe('sheet');
});
