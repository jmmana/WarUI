import { afterEach, expect, test, vi } from 'vitest';
import { defineWarElement, WarElement } from '../../index.js';
import { OverlayController } from './overlay-controller.js';
import {
  LayerManager,
  Z_INDEX_BASE,
  Z_INDEX_FALLBACK,
  Z_INDEX_LIMIT,
  clampZIndex,
  resolveZIndex,
} from './layer-manager.js';

vi.mock('@floating-ui/dom', async (importActual) => ({
  ...(await importActual<typeof import('@floating-ui/dom')>()),
  autoUpdate: () => () => undefined,
}));

class LayerFixture extends WarElement {}
defineWarElement('overlay-layer-fixture', LayerFixture);

afterEach(() => document.body.replaceChildren());

function layer(options: { zIndexStrategy?: 'auto' | 'fixed'; zIndex?: number }) {
  const host = new LayerFixture();
  const anchor = document.createElement('button');
  const panel = document.createElement('section');
  panel.hidden = true;
  host.append(anchor, panel);
  document.body.append(host);
  const controller = new OverlayController(host, {
    mode: 'popover',
    anchor: () => anchor,
    panel: () => panel,
    ...options,
  });
  return { panel, controller };
}

const z = (panel: HTMLElement) => Number(panel.style.zIndex);

test('auto mode assigns increasing values in open order', () => {
  const first = layer({ zIndexStrategy: 'auto' });
  const second = layer({ zIndexStrategy: 'auto' });
  second.controller.open();
  first.controller.open();
  expect(z(second.panel)).toBe(Z_INDEX_BASE);
  expect(z(first.panel)).toBe(Z_INDEX_BASE + 1);
});

test('closing an overlay releases its slot', () => {
  const a = layer({ zIndexStrategy: 'auto' });
  const b = layer({ zIndexStrategy: 'auto' });
  const c = layer({ zIndexStrategy: 'auto' });
  a.controller.open();
  b.controller.open();
  const bValue = z(b.panel);
  b.controller.close();
  expect(b.panel.style.zIndex).toBe('');
  c.controller.open();
  expect(z(c.panel)).toBe(bValue);
});

test('fixed mode applies the exact value and clamps out-of-range numbers', () => {
  const exact = layer({ zIndexStrategy: 'fixed', zIndex: 1234 });
  const huge = layer({ zIndexStrategy: 'fixed', zIndex: 9e12 });
  exact.controller.open();
  huge.controller.open();
  expect(z(exact.panel)).toBe(1234);
  expect(z(huge.panel)).toBe(Z_INDEX_LIMIT);
});

test('css-var mode references the documented variable with a fallback', () => {
  const value = resolveZIndex(
    { zIndexStrategy: 'css-var' },
    new LayerManager(),
    {},
  );
  expect(value).toBe(`var(--war-z-command-palette, ${Z_INDEX_FALLBACK})`);
});

test('layer groups compete separately and clamping handles bad numbers', () => {
  const manager = new LayerManager();
  expect(manager.acquire({}, 'a')).toBe(Z_INDEX_BASE);
  expect(manager.acquire({}, 'b')).toBe(Z_INDEX_BASE);
  expect(clampZIndex(Number.NaN)).toBe(Z_INDEX_FALLBACK);
  expect(clampZIndex(-1e12)).toBe(-Z_INDEX_LIMIT);
});