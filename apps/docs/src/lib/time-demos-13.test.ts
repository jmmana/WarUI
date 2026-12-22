import { afterEach, expect, test } from 'vitest';
import { timeDemos13 } from './time-demos-13.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos13)[0]!));
const key = (el: Element, k: string, shiftKey = false) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      shiftKey,
      bubbles: true,
      cancelable: true,
    }),
  );

test('every example mounts a picker in time mode', async () => {
  for (const id of Object.keys(timeDemos13)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    target.remove();
  }
});

test('F02 names, toggles and hides the trigger', async () => {
  const x = await open('TIME-A10-F02');
  expect(x.$('[part=trigger]').getAttribute('aria-label')).toContain(
    'Choose appointment time',
  );
  await x.button('toggle()');
  expect(x.el.open).toBe(true);
  await x.button('Hide icon');
  expect(x.root.querySelector('[part=trigger]')).toBeNull();
  await x.button('Show icon');
  expect(x.root.querySelector('[part=trigger]')).not.toBeNull();
});

test('F04 traps Tab inside the popup', async () => {
  const x = await open('TIME-A10-F04');
  x.el.show();
  await x.settle();
  const items = [
    ...x.$('[part=popup]').querySelectorAll<HTMLElement>('button:not([disabled])'),
  ];
  expect(items.length).toBeGreaterThan(1);
  items.at(-1)!.focus();
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
  });
  items.at(-1)!.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
  expect(x.el.restoreFocus).toBe('trigger');
});

test('F13 toggles the portal', async () => {
  const x = await open('TIME-A10-F13');
  expect(x.el.disablePortal).toBe(false);
  await x.button('disablePortal = true');
  expect(x.el.disablePortal).toBe(true);
});

test('F15 keeps the anchor watch option', async () => {
  const x = await open('TIME-A10-F15');
  expect(x.el.whenAnchorHidden).toBe('close');
  await x.button('whenAnchorHidden = keep');
  expect(x.el.whenAnchorHidden).toBe('keep');
  expect(x.el.repositionOnResize).toBe(true);
});

test('F17 opens in editor mode, commits on Enter and cancels on Escape', async () => {
  const x = await open('TIME-A10-F17');
  expect(x.el.open).toBe(true);
  const input = x.$('[part=input]');
  key(input, 'Enter');
  await x.settle();
  expect(x.log()).toContain('editor-commit');
  expect(x.el.open).toBe(false);
  x.el.show();
  await x.settle();
  key(x.$('[part=input]'), 'Escape');
  await x.settle();
  expect(x.log()).toContain('editor-cancel');
});

test('F18 pins the layer', async () => {
  const x = await open('TIME-A10-F18');
  expect(x.el.layerZIndex).toBe(1200);
  await x.button('layerZIndex = 2000');
  expect(x.el.layerZIndex).toBe(2000);
});

test('F19 switches the position strategy', async () => {
  const x = await open('TIME-A10-F19');
  await x.button('positionStrategy = absolute');
  expect(x.el.positionStrategy).toBe('absolute');
});

test('F20 forces the sheet layout', async () => {
  const x = await open('TIME-A10-F20');
  expect(x.el.dataset['layout']).toBe('anchored');
  await x.button('popupLayout = sheet');
  expect(x.el.dataset['layout']).toBe('sheet');
  await x.button('mobilePresentation = fullscreen');
  expect(x.el.mobilePresentation).toBe('fullscreen');
});
