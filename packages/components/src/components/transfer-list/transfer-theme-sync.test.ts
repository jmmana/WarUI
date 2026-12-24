import { afterEach, expect, it, vi } from 'vitest';
import { syncStyles } from './transfer-theme-sync.js';
import type { WarTransferListHost } from './transfer-host.js';

afterEach(() => vi.unstubAllGlobals());

it('does nothing when an update runs after the window is gone', () => {
  vi.stubGlobal('CSSStyleSheet', undefined);
  const host = {
    renderRoot: { adoptedStyleSheets: [{}] },
    constructor: { elementStyles: [{}] },
  } as unknown as WarTransferListHost;
  expect(() => syncStyles(host)).not.toThrow();
});
