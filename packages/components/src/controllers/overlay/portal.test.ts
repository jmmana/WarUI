import { afterEach, expect, test, vi } from 'vitest';
import { defineWarElement, WarElement } from '../../index.js';
import { OverlayController } from './overlay-controller.js';
import { resolvePortalTarget } from './portal.js';

vi.mock('@floating-ui/dom', async (importActual) => ({
  ...(await importActual<typeof import('@floating-ui/dom')>()),
  autoUpdate: () => () => undefined,
}));

class PortalFixture extends WarElement {}
defineWarElement('overlay-portal-fixture', PortalFixture);

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function setup(portalTarget?: Parameters<typeof resolvePortalTarget>[0]) {
  const container = document.createElement('div');
  container.id = 'target';
  const host = new PortalFixture();
  const anchor = document.createElement('button');
  const panel = document.createElement('section');
  panel.id = 'panel';
  panel.hidden = true;
  host.append(anchor, panel);
  document.body.append(container, host);
  const controller = new OverlayController(host, {
    mode: 'popover',
    anchor: () => anchor,
    panel: () => panel,
    portalTarget,
  });
  return { container, host, anchor, panel, controller };
}

test('portalTarget accepts an element, a selector string or a function', () => {
  const byElement = setup();
  expect(resolvePortalTarget(byElement.container, document)).toBe(
    byElement.container,
  );
  expect(resolvePortalTarget('#target', document)).toBe(byElement.container);
  expect(resolvePortalTarget(() => byElement.container, document)).toBe(
    byElement.container,
  );
});

test('the panel moves into the target while open and returns on close', () => {
  const { container, host, panel, controller } = setup('#target');
  controller.open();
  expect(panel.parentNode).toBe(container);
  expect(panel.id).toBe('panel');
  controller.close();
  expect(panel.parentNode).toBe(host);
});

test('a missing target falls back to document.body with a warning', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const { panel, controller } = setup('#does-not-exist');
  controller.open();
  expect(panel.parentNode).toBe(document.body);
  expect(warn).toHaveBeenCalledOnce();
});

test('disablePortal keeps the panel in place', () => {
  const { host, anchor, panel } = setup();
  const controller = new OverlayController(host, {
    mode: 'popover',
    anchor: () => anchor,
    panel: () => panel,
    portalTarget: '#target',
    disablePortal: true,
  });
  controller.open();
  expect(panel.parentNode).toBe(host);
});

test('unmounting the host removes the portaled node from the target', () => {
  const { container, host, panel, controller } = setup('#target');
  controller.open();
  expect(container.contains(panel)).toBe(true);
  host.remove();
  expect(container.contains(panel)).toBe(false);
});

test('removing the target while open closes the overlay', async () => {
  const { container, controller } = setup('#target');
  const closed = vi.fn();
  document.addEventListener('war-close', closed);
  controller.open();
  container.remove();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(controller.isOpen).toBe(false);
  expect(closed).toHaveBeenCalledOnce();
  document.removeEventListener('war-close', closed);
});