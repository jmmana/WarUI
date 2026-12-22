import { afterEach, expect, test } from 'vitest';
import { timeDemos6 } from './time-demos-6.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos6)[0]!));

test('every example in this set mounts the picker in time mode', async () => {
  for (const id of Object.keys(timeDemos6)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    expect(el.shadowRoot, id).not.toBeNull();
    target.remove();
  }
});

test('TIME-A03-F05 columns offer keyboard options', async () => {
  const x = await open('TIME-A03-F05');
  expect(x.el.pageSize).toBe(10);
  await x.button(
    'wrapNavigation toggle'.replace(
      'wrapNavigation toggle',
      'Toggle wrapNavigation',
    ),
  );
  expect(x.el.wrapNavigation).toBe(true);
  expect(x.all('[aria-label=Hours] [role=option]:not([disabled])').length).toBe(
    17,
  );
});

test('TIME-A03-F06 shows the clock and advances to minutes', async () => {
  const x = await open('TIME-A03-F06');
  x.$('.mark[data-value="3"]').dispatchEvent(
    new MouseEvent('click', { bubbles: true }),
  );
  await x.settle();
  expect(x.log()).toContain('clock-view-change');
});

test('TIME-A03-F07 drags on the dial', async () => {
  const x = await open('TIME-A03-F07');
  expect(x.el.clockDrag).toBe(true);
  expect(x.$('[part=dial-proxy]').getAttribute('aria-label')).toBe('Minutes');
  await x.button('Toggle clockDrag');
  expect(x.el.clockDrag).toBe(false);
});

test('TIME-A03-F08 lists 21 slots', async () => {
  const x = await open('TIME-A03-F08');
  expect(x.all('[data-slot]')).toHaveLength(21);
  await x.button('Show duration from 08:00');
  expect(x.all('[part=slot-duration]').length).toBe(21);
});

test('TIME-A03-F09 steps the minutes', async () => {
  const x = await open('TIME-A03-F09');
  x.$('.stepper-unit[data-unit=minute] [part=stepper-up]').click();
  await x.settle();
  expect(x.log()).toContain('value-change');
});

test('TIME-A03-F10 rounds Now and honours the zone', async () => {
  const x = await open('TIME-A03-F10');
  x.$('[part=now-button]').click();
  await x.settle();
  expect(String(x.el.getValue())).toContain('13:45');
  await x.button('nowTimeZone = Asia/Tokyo');
  x.$('[part=now-button]').click();
  await x.settle();
  expect(String(x.el.getValue())).toContain('22:45');
});

test('TIME-A03-F16 toggles views', async () => {
  const x = await open('TIME-A03-F16');
  x.$('[data-view=stepper]').click();
  await x.settle();
  expect(x.log()).toContain('"view":"stepper","previousView":"clock"');
});

test('TIME-A03-F18 renders custom slots', async () => {
  const x = await open('TIME-A03-F18');
  expect(x.$('[data-slot="09:30"]').textContent).toContain('2 left');
  expect(x.$('[data-slot="09:30"]').getAttribute('aria-label')).toBe(
    '09:30, 2 places left',
  );
  expect(x.$('[data-slot="09:30"]').classList.contains('peak')).toBe(true);
});

test('TIME-A03-F21 drives the panel from code', async () => {
  const x = await open('TIME-A03-F21');
  await x.button('show()');
  expect(x.el.open).toBe(true);
  await x.button('setTimeView(columns)');
  expect(x.el.timeView).toBe('columns');
  await x.button('close("programmatic")');
  expect(x.el.open).toBe(false);
  expect(x.log()).toContain('programmatic');
});
