import { afterEach, expect, test, vi } from 'vitest';
import { defineWarElement, WarElement } from '../../index.js';
import { OverlayController } from './overlay-controller.js';
import { lockScroll } from './scroll-lock.js';

const autoUpdate = vi.hoisted(() => vi.fn(() => () => undefined));

vi.mock('@floating-ui/dom', async (importActual) => ({
  ...(await importActual<typeof import('@floating-ui/dom')>()),
  autoUpdate,
}));

class OverlayFixture extends WarElement {}
defineWarElement('overlay-unit-fixture', OverlayFixture);

afterEach(() => {
  document.body.replaceChildren();
  autoUpdate.mockClear();
});

function layer(position?: 'anchored' | 'fixed') {
  const host = new OverlayFixture();
  const anchor = document.createElement('button');
  const panel = document.createElement('section');
  panel.hidden = true;
  host.append(anchor, panel);
  document.body.append(host);
  return {
    host,
    anchor,
    panel,
    controller: new OverlayController(host, {
      mode: 'popover',
      anchor: () => anchor,
      panel: () => panel,
      position,
    }),
  };
}

test('opening is idempotent and a before-close listener can veto closure', () => {
  const { host, panel, controller } = layer();
  const opened = vi.fn();
  const closed = vi.fn();
  host.addEventListener('war-open', opened);
  host.addEventListener('war-close', closed);
  host.addEventListener('war-before-close', (event) => event.preventDefault(), {
    once: true,
  });
  expect(controller.open()).toBe(true);
  expect(controller.open()).toBe(false);
  expect(panel.hidden).toBe(false);
  expect(controller.close()).toBe(false);
  expect(controller.isOpen).toBe(true);
  expect(controller.close()).toBe(true);
  expect(panel.hidden).toBe(true);
  expect(opened).toHaveBeenCalledOnce();
  expect(closed).toHaveBeenCalledOnce();
});

test('Escape closes only the most recent overlay and returns focus to its anchor', () => {
  const first = layer();
  const second = layer();
  first.controller.open();
  second.controller.open();
  expect(first.controller.close()).toBe(false);
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
  );
  expect(second.controller.isOpen).toBe(false);
  expect(first.controller.isOpen).toBe(true);
  expect(document.activeElement).toBe(second.anchor);
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
  );
  expect(first.controller.isOpen).toBe(false);
  expect(document.activeElement).toBe(first.anchor);
});

test('anchored overlays track the anchor position by default', () => {
  const { controller } = layer();
  controller.open();
  expect(autoUpdate).toHaveBeenCalledOnce();
});

test('fixed-position overlays do not track the anchor but still open and close', () => {
  const { controller, panel } = layer('fixed');
  expect(controller.open()).toBe(true);
  expect(autoUpdate).not.toHaveBeenCalled();
  expect(panel.hidden).toBe(false);
  expect(controller.close()).toBe(true);
  expect(panel.hidden).toBe(true);
});

test('nested scroll locks restore the previous inline value only on the final unlock', () => {
  const style = document.documentElement.style;
  style.setProperty('overflow', 'scroll');
  const first = lockScroll(document);
  const second = lockScroll(document);
  first();
  expect(style.getPropertyValue('overflow')).toBe('hidden');
  second();
  expect(style.getPropertyValue('overflow')).toBe('scroll');
  style.removeProperty('overflow');
});