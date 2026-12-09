import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test } from 'vitest';
import { WarPasswordInput } from './generated/WarPasswordInput.js';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => document.body.replaceChildren());

function mount() {
  const host = document.body.appendChild(document.createElement('div'));
  return { host, root: createRoot(host) };
}

test('the wrapper registers its element and gives onInput the password', async () => {
  const { host, root } = mount();
  const seen: unknown[] = [];
  const outside: unknown[] = [];
  host.addEventListener('war-input', (event) =>
    outside.push((event as CustomEvent).detail),
  );
  act(() => {
    root.render(
      createElement(WarPasswordInput, {
        onInput: (event: CustomEvent<unknown>) =>
          seen.push(
            event.detail,
            (event.target as unknown as { value: string }).value,
          ),
      }),
    );
  });
  expect(customElements.get('war-password-input')).toBeDefined();
  const field = host.querySelector('war-password-input')!;
  await (field as unknown as { updateComplete: Promise<unknown> })
    .updateComplete;
  const input = field.shadowRoot!.querySelector('input')!;
  input.value = 'secret';
  input.dispatchEvent(new InputEvent('input', { bubbles: true }));
  expect(seen).toEqual([{ value: 'secret' }, 'secret']);
  expect(outside).toEqual([null]);
  act(() => root.unmount());
});
