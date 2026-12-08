import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, test } from 'vitest';
import { WarPasswordInput } from './generated/WarPasswordInput.js';
import { WarGrid } from './war-grid.js';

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

test('WarGrid assigns config only when its inputs change', () => {
  const { host, root } = mount();
  const columns = [{ id: 'a' }];
  const rowData = [{ a: 1 }];
  const render = (data: Record<string, unknown>[], title: string) =>
    act(() => {
      root.render(createElement(WarGrid, { columns, rowData: data, title }));
    });
  render(rowData, 'one');
  const grid = host.querySelector('war-grid') as HTMLElement & {
    config?: unknown;
  };
  const first = grid.config;
  render(rowData, 'two');
  expect(grid.config).toBe(first);
  render([{ a: 2 }], 'three');
  expect(grid.config).not.toBe(first);
  act(() => root.unmount());
});
