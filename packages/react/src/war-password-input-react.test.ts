import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vitest';
import { WarPasswordInput } from './generated/WarPasswordInput.js';

test('PASS-A08-F02 binds the real element from React', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const source =
    '../../components/src/components/password-input/war-password-input.js';
  await import(/* @vite-ignore */ source);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const seen: string[] = [];
  act(() => {
    root.render(
      createElement(WarPasswordInput, {
        value: 'first',
        minLength: 8,
        onInput: (event: CustomEvent<unknown>) =>
          seen.push((event.target as unknown as { value: string }).value),
      }),
    );
  });
  const field = host.querySelector('war-password-input')!;
  await (field as unknown as { updateComplete: Promise<unknown> })
    .updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  expect(input.value).toBe('first');
  expect(input.getAttribute('minlength')).toBe('8');
  input.value = 'second';
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  expect(seen).toEqual(['second']);
  act(() => root.unmount());
  host.remove();
});
