/// <reference types="vite/client" />
import { act, createElement, createRef } from 'react';
import { createRequire } from 'node:module';
import { expect, test, vi } from 'vitest';
import { WarDrawer } from './generated/WarDrawer.js';
import { WarTextBox } from './generated/WarTextBox.js';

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
(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const mount = () => {
  const host = document.body.appendChild(document.createElement('div'));
  return { host, root: createRoot(host) };
};

test('a prop that goes back to undefined restores the element default', async () => {
  const source = '../../components/src/components/text-box/war-text-box.js';
  await import(/* @vite-ignore */ source);
  const { host, root } = mount();
  const ref = createRef<HTMLElement>();
  const view = (props: Record<string, unknown>) =>
    createElement(WarTextBox, { ref, ...props });
  act(() => root.render(view({})));
  const el = ref.current as HTMLElement & Record<string, unknown>;
  const initial = [el['errorText'], el['value']];
  el['label'] = 'Set by hand';
  act(() => root.render(view({ errorText: 'Required', value: 'a' })));
  expect([el['errorText'], el['value']]).toEqual(['Required', 'a']);
  act(() => root.render(view({})));
  expect([el['errorText'], el['value']]).toEqual(initial);
  // Never set through the wrapper, so it is not the wrapper's to reset.
  expect(el['label']).toBe('Set by hand');
  act(() => root.unmount());
  host.remove();
});

test('open-state callbacks ignore the events of nested elements', async () => {
  const source = '../../components/src/components/drawer/war-drawer.js';
  await import(/* @vite-ignore */ source);
  const { host, root } = mount();
  const ref = createRef<HTMLElement>();
  const onOpenChange = vi.fn();
  act(() =>
    root.render(
      createElement(
        WarDrawer,
        { ref, onOpenChange },
        createElement('div', { className: 'inner' }),
      ),
    ),
  );
  const fire = (from: Element) =>
    from.dispatchEvent(
      new CustomEvent('war-open-change', {
        bubbles: true,
        composed: true,
        detail: { open: false },
      }),
    );
  fire(ref.current!.querySelector('.inner')!);
  expect(onOpenChange).not.toHaveBeenCalled();
  fire(ref.current!);
  expect(onOpenChange).toHaveBeenCalledTimes(1);
  act(() => root.unmount());
  host.remove();
});
