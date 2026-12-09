import { act, createElement, createRef, StrictMode } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';

// react-dom is only a dependency of the sample app; it shares this react instance.
const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => {
    render: (node: unknown) => void;
    unmount: () => void;
  };
};
import { WarDrawer } from './generated/WarDrawer.js';

test('DRAW-A13-F02 React adapter: controlled drawer and StrictMode', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source = '../../components/src/components/drawer/war-drawer.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<HTMLElement>();
  const view = (open: boolean) =>
    createElement(
      StrictMode,
      null,
      createElement(WarDrawer, {
        ref,
        open,
        controlled: true,
        heading: 'Settings',
      } as never),
    );
  act(() => root.render(view(false)));
  const el = ref.current as HTMLElement & {
    updateComplete: Promise<unknown>;
    open: boolean;
  };
  await el.updateComplete;
  expect(el.open).toBe(false);
  act(() => root.render(view(true)));
  await el.updateComplete;
  expect(el.open).toBe(true);
  act(() => root.render(view(false)));
  await el.updateComplete;
  expect(el.open).toBe(false);
  act(() => root.unmount());
  host.remove();
});
