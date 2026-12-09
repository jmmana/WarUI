import { createElement, createRef, act } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/modal/war-modal';
import { WarModal } from './generated/WarModal.js';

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

test('MODA-A10-F02 drives war-modal from React state', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<HTMLElement>();
  const seen: boolean[] = [];
  const view = (open: boolean) =>
    createElement(WarModal, {
      ref,
      open,
      controlled: true,
      heading: 'React',
      onOpenChange: (event) => seen.push(event.detail.open),
    });
  act(() => root.render(view(true)));
  const element = ref.current as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await element.updateComplete;
  const dialog = element.shadowRoot!.querySelector('dialog')!;
  expect(dialog.open).toBe(true);
  element.shadowRoot!.querySelector<HTMLButtonElement>('[part=close]')!.click();
  expect(seen).toEqual([false]);
  act(() => root.render(view(false)));
  await element.updateComplete;
  expect(dialog.open).toBe(false);
  act(() => root.unmount());
});
