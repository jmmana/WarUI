import { afterEach, expect, it, vi } from 'vitest';
import './war-app-bar.js';
import type { WarAppBar } from './war-app-bar.js';
afterEach(() => document.body.replaceChildren());

it('APPB-A10-F03 publishes semantic snapshots, disposes and restores imperative focus', async () => {
  const trigger = document.body.appendChild(document.createElement('button'));
  const bar = document.body.appendChild(
    document.createElement('war-app-bar'),
  ) as unknown as WarAppBar;
  await bar.updateComplete;
  const listener = vi.fn();
  const stop = bar.subscribe(listener);
  const initial = bar.getSnapshot();
  bar.onScroll();
  await bar.updateComplete;
  expect(bar.getSnapshot()).toBe(initial);
  expect(listener).not.toHaveBeenCalled();
  trigger.focus();
  bar.expandSearch();
  await bar.updateComplete;
  expect(bar.shadowRoot?.activeElement?.tagName).toBe('INPUT');
  expect(bar.getSnapshot().searchOpen).toBe(true);
  expect(listener).toHaveBeenCalledOnce();
  bar.collapseSearch();
  await bar.updateComplete;
  expect(document.activeElement).toBe(trigger);
  bar.openMobileDrawer();
  await bar.updateComplete;
  expect(bar.getState().drawerOpen).toBe(true);
  bar.closeAllMenus();
  await bar.updateComplete;
  expect(bar.getState().drawerOpen).toBe(false);
  expect(document.activeElement).toBe(trigger);
  stop();
  listener.mockClear();
  bar.expandSearch();
  await bar.updateComplete;
  expect(listener).not.toHaveBeenCalled();
});
