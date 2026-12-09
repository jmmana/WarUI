import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vitest';
import { WarSearchBox } from './generated/WarSearchBox.js';

test('SEAR-A10-F02 binds the real element from React', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source = '../../components/src/components/search-box/war-search-box.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const seen: string[] = [];
  act(() => {
    root.render(
      createElement(WarSearchBox, {
        value: 'a',
        placeholder: 'Find',
        onInput: (event: CustomEvent<unknown>) =>
          seen.push((event.target as unknown as { value: string }).value),
      }),
    );
  });
  const field = host.querySelector('war-search-box')!;
  await (field as unknown as { updateComplete: Promise<unknown> })
    .updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  expect(input.placeholder).toBe('Find');
  input.value = 'ab';
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  expect(seen).toEqual(['ab']);
  act(() => root.unmount());
  host.remove();
});
