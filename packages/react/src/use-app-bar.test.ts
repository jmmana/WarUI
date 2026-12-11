import { act, createElement, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import '@warlockcode/warui/components/app-bar/war-app-bar';
import type { WarAppBar } from '@warlockcode/warui';
import { useAppBar, type WarAppBarRef } from './use-app-bar.js';
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('APPB-A10-F03 isolates the child subscriber and cleans up on unmount', async () => {
  let parentRenders = 0;
  let api: ReturnType<typeof useAppBar>;
  function Child({ barRef }: { barRef: WarAppBarRef }) {
    api = useAppBar(barRef);
    return createElement('output', null, String(api.isScrolled));
  }
  function Parent() {
    parentRenders++;
    const ref = useRef<WarAppBar>(null);
    return createElement(
      'div',
      null,
      createElement('war-app-bar', { ref }),
      createElement(Child, { barRef: ref }),
    );
  }
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(Parent));
    await Promise.resolve();
  });
  const bar = host.querySelector('war-app-bar') as unknown as WarAppBar;
  await act(async () => {
    api!.expandSearch();
    await bar.updateComplete;
  });
  expect(bar.getState().searchOpen).toBe(true);
  const scroller = document.body.appendChild(document.createElement('div'));
  scroller.id = 'hook-scroll';
  bar.scrollTarget = '#hook-scroll';
  await act(async () => {
    scroller.scrollTop = 40;
    bar.onScroll();
    await bar.updateComplete;
  });
  expect(host.querySelector('output')?.textContent).toBe('true');
  expect(parentRenders).toBe(1);
  await act(async () => {
    root.unmount();
    await Promise.resolve();
  });
  expect(() => api!.openMobileDrawer()).not.toThrow();
  host.remove();
  scroller.remove();
});

it('APPB-A10-F03 is safe before a ref attaches and unsubscribes', async () => {
  const stop = vi.fn();
  const ref: WarAppBarRef = { current: null };
  let api: ReturnType<typeof useAppBar>;
  function Consumer() {
    api = useAppBar(ref);
    return null;
  }
  const host = document.createElement('div');
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(Consumer));
    await Promise.resolve();
  });
  expect(() => {
    api!.expandSearch();
    api!.collapseSearch();
    api!.closeAllMenus();
    api!.openMobileDrawer();
  }).not.toThrow();
  await act(async () => {
    root.unmount();
    await Promise.resolve();
  });
  const bar = document.createElement('war-app-bar') as unknown as WarAppBar;
  vi.spyOn(bar, 'subscribe').mockReturnValue(stop);
  ref.current = bar;
  const next = createRoot(host);
  await act(async () => {
    next.render(createElement(Consumer));
    await Promise.resolve();
  });
  await act(async () => {
    next.unmount();
    await Promise.resolve();
  });
  expect(stop).toHaveBeenCalledOnce();
});
