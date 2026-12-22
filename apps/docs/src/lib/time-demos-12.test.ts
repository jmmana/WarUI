import { afterEach, expect, test } from 'vitest';
import { timeDemos12 } from './time-demos-12.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
  document.adoptedStyleSheets = [];
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos12)[0]!));

test('every example mounts a picker in time mode', async () => {
  for (const id of Object.keys(timeDemos12)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    target.remove();
  }
});

test('F01 tokens are set on the host and listed', async () => {
  const x = await open('TIME-A09-F01');
  await x.button('accent = success');
  expect(x.el.style.getPropertyValue('--war-dtp-accent')).toContain('success');
  await x.button('getThemeTokens()');
  expect(x.log()).toContain('--war-dtp-accent');
});

test('F03 high contrast reflects and toggles', async () => {
  const x = await open('TIME-A09-F03');
  expect(x.el.hasAttribute('high-contrast-theme')).toBe(true);
  await x.button('Toggle high contrast');
  expect(x.el.hasAttribute('high-contrast-theme')).toBe(false);
});

test('F06 container and instance tokens are set at different scopes', async () => {
  const x = await open('TIME-A09-F06');
  const holder = x.el.parentElement!;
  await x.button('Container accent');
  expect(holder.style.getPropertyValue('--war-dtp-accent')).toContain('info');
  await x.button('Instance accent');
  expect(x.el.style.getPropertyValue('--war-dtp-accent')).toContain('warning');
  await x.button('Reset');
  expect(holder.style.getPropertyValue('--war-dtp-accent')).toBe('');
});

test('F08 exposes named parts and accepts an outside stylesheet', async () => {
  const x = await open('TIME-A09-F08');
  await x.button('List parts');
  expect(x.log()).toContain('segment');
  await x.button('Apply ::part rule');
  expect(document.adoptedStyleSheets.length).toBe(1);
});

test('F10 applies per-part styles', async () => {
  const x = await open('TIME-A09-F10');
  expect(x.el.slotStyles).toEqual({ option: 'border-radius: 12px' });
});

test('F12 renders custom option text', async () => {
  const x = await open('TIME-A09-F12');
  expect(x.$('[role=option][data-selected]').textContent).toContain(
    '(selected)',
  );
});

test('F13 shows custom icons', async () => {
  const x = await open('TIME-A09-F13');
  expect(x.$('[part=trigger]').textContent?.trim()).toBe('◷');
});

test('F14 replaces the action bar and wires the actions', async () => {
  const x = await open('TIME-A09-F14');
  const buttons = x.all('[part=actions] [data-action]');
  expect(buttons.map((b) => b.dataset['action'])).toEqual([
    'accept',
    'cancel',
    'clear',
    'now',
  ]);
  buttons[2]!.click();
  await x.settle();
  expect(x.log()).toContain('clear');
});

test('F15 shows column headings', async () => {
  const x = await open('TIME-A09-F15');
  expect(x.all('[part=column-header]').map((h) => h.textContent)).toEqual([
    'Hr',
    'Min',
    'Sec',
  ]);
});

test('F16 switches the popup animation', async () => {
  const x = await open('TIME-A09-F16');
  await x.button('popupAnimation = slide');
  expect(x.$('[part=popup]').dataset['animation']).toBe('slide');
});

test('F19 returns headless bags', async () => {
  const x = await open('TIME-A09-F19');
  await x.button('getHeadless()');
  expect(x.log()).toContain('"role":"dialog"');
});

test('F20 round-trips theme tokens through JSON', async () => {
  const x = await open('TIME-A09-F20');
  await x.button('Set accent');
  await x.button('Export');
  expect(x.log()).toContain('--war-dtp-accent');
  x.el.style.removeProperty('--war-dtp-accent');
  await x.button('Import');
  expect(x.el.style.getPropertyValue('--war-dtp-accent')).toContain('danger');
  expect(x.el.importTheme('not json')).toEqual([]);
});
