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
import { WarComboBox } from './generated/WarComboBox.js';

test('COMB-A13-F02 React adapter: controlled value and ref', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source = '../../components/src/components/combo-box/war-combo-box.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<HTMLElement>();
  const view = (value: string) =>
    createElement(
      StrictMode,
      null,
      createElement(WarComboBox, {
        ref,
        value,
        options: ['Lisbon', 'Oslo'],
      } as never),
    );
  act(() => root.render(view('Lisbon')));
  const el = ref.current as HTMLElement & {
    updateComplete: Promise<unknown>;
    value: string;
  };
  await el.updateComplete;
  expect(el.value).toBe('Lisbon');
  act(() => root.render(view('Oslo')));
  await el.updateComplete;
  expect(el.value).toBe('Oslo');
  expect(host.querySelector('war-combo-box')).toBe(el);
  act(() => root.unmount());
  host.remove();
});
