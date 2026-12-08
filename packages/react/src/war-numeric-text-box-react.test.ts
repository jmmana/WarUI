import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vitest';
import { WarNumericTextBox } from './generated/WarNumericTextBox.js';

test('NUME-A10-F02 binds the real element from React', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source =
    '../../components/src/components/numeric-text-box/war-numeric-text-box.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const seen: unknown[] = [];
  act(() => {
    root.render(
      createElement(WarNumericTextBox, {
        value: 3,
        max: 4,
        onChange: (event: CustomEvent<unknown>) => seen.push(event.detail),
      }),
    );
  });
  const field = host.querySelector('war-numeric-text-box')!;
  await (field as unknown as { updateComplete: Promise<unknown> })
    .updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  expect(input.value).toBe('3');
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }),
  );
  expect(seen).toEqual([{ value: 4 }]);
  act(() => root.unmount());
  host.remove();
});
