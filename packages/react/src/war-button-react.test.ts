import { act, createElement, createRef, StrictMode } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import { WarButton } from './generated/WarButton.js';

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

const setup = async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source = '../../components/src/components/button/war-button.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  return { host, root: createRoot(host) };
};

test('BUTT-A12-F02 React adapter: ref, onClick, className and rest props', async () => {
  const { host, root } = await setup();
  const ref = createRef<HTMLElement>();
  const clicks: string[] = [];
  const view = (props: Record<string, unknown>) =>
    createElement(
      StrictMode,
      null,
      createElement(
        WarButton,
        {
          ref,
          className: 'extra',
          'data-testid': 'save',
          onClick: () => clicks.push('click'),
          ...props,
        } as never,
        'Save',
      ),
    );
  act(() => root.render(view({})));
  const el = host.querySelector('war-button') as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await el.updateComplete;
  expect(ref.current).toBe(el);
  expect(el.classList.contains('extra')).toBe(true);
  expect(el.getAttribute('data-testid')).toBe('save');
  expect(el.textContent).toBe('Save');
  el.click();
  expect(clicks).toEqual(['click']);
  act(() => root.render(view({ disabled: true })));
  await el.updateComplete;
  expect(el.hasAttribute('disabled')).toBe(true);
  act(() => root.unmount());
  host.remove();
});
