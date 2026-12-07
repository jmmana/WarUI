import { act, createElement, createRef, StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import '@warlockcode/warui';
import { WarTextBox } from './index.js';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Box = HTMLElementTagNameMap['war-text-box'];

async function render(
  node: Parameters<ReturnType<typeof createRoot>['render']>[0],
) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(node);
    await Promise.resolve();
  });
  const box = container.querySelector<Box>('war-text-box')!;
  await box.updateComplete;
  const input = box.shadowRoot!.querySelector('input')!;
  const type = (text: string) =>
    act(async () => {
      input.value = text;
      input.dispatchEvent(
        new Event('input', { bubbles: true, composed: true }),
      );
      await Promise.resolve();
    });
  return { root, box, input, type };
}

afterEach(() => {
  document.body.replaceChildren();
});

it('TEXT-A13-F03 supports controlled and uncontrolled modes', async () => {
  const changes = vi.fn();
  function Controlled() {
    const [value, setValue] = useState('a');
    return createElement(WarTextBox, {
      label: 'Name',
      value,
      onValueChange: (event) => {
        changes();
        const next = (event as CustomEvent<{ value: string }>).detail.value;
        if (next !== 'no') setValue(next.toUpperCase());
      },
    });
  }
  const controlled = await render(
    createElement(StrictMode, null, createElement(Controlled)),
  );
  await controlled.type('ab');
  expect(controlled.input.value).toBe('AB');
  await controlled.type('no');
  expect(controlled.input.value).toBe('AB');
  expect(changes).toHaveBeenCalledTimes(2);
  act(() => controlled.root.unmount());
  document.body.replaceChildren();

  const free = await render(
    createElement(WarTextBox, { label: 'Name', defaultValue: 'Guest' }),
  );
  expect(free.input.value).toBe('Guest');
  await free.type('Ada');
  expect(free.box.value).toBe('Ada');
});

it('TEXT-A13-F04 forwards the ref with the imperative methods', async () => {
  const ref = createRef<HTMLElement>();
  const { box, input } = await render(
    createElement(WarTextBox, { ref, label: 'File', defaultValue: 'a.pdf' }),
  );
  expect(ref.current).toBe(box);
  box.select();
  expect(box.getSelection()).toEqual({ start: 0, end: 5 });
  expect(box.inputElement).toBe(input);
  box.clear();
  expect(box.getValue()).toBe('');
});
