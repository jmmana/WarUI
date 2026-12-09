import { createElement, createRef, act } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import '@warlockcode/warui/components/tabs/war-tabs';
import { WarTabs } from './generated/WarTabs.js';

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

test('TABS-A10-F02 drives war-tabs from React state', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const ref = createRef<HTMLElement>();
  const seen: string[] = [];
  const view = (value: string) =>
    createElement(
      WarTabs,
      {
        ref,
        value,
        controlled: true,
        label: 'React',
        onChange: (event) => seen.push(event.detail.value),
      },
      createElement('div', { slot: 'a', 'data-label': 'A' }, 'one'),
      createElement('div', { slot: 'b', 'data-label': 'B' }, 'two'),
    );
  act(() => root.render(view('a')));
  const element = ref.current as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await element.updateComplete;
  element.shadowRoot!.querySelectorAll('button')[1]!.click();
  expect(seen).toEqual(['b']);
  act(() => root.render(view('b')));
  await element.updateComplete;
  expect(
    element.shadowRoot!.querySelector('[aria-selected=true]')!.textContent,
  ).toContain('B');
  act(() => root.unmount());
});
