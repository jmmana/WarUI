import { act, createElement, StrictMode, useState } from 'react';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import { WarTextBox } from './generated/WarTextBox.js';
import { WarTextArea } from './generated/WarTextArea.js';

const sampleRequire = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (container: Element) => {
    render: (node: unknown) => void;
    unmount: () => void;
  };
};

test('onValueChange drives a controlled form in StrictMode', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  const box = '../../components/src/components/text-box/war-text-box.js';
  const area = '../../components/src/components/text-area/war-text-area.js';
  await import(/* @vite-ignore */ box);
  await import(/* @vite-ignore */ area);
  const seen: string[] = [];
  const Form = () => {
    const [a, setA] = useState('');
    const [b, setB] = useState('');
    return createElement(
      StrictMode,
      null,
      createElement(WarTextBox, {
        value: a,
        onValueChange: (event: CustomEvent<unknown>) => {
          const detail = event.detail as { value: string };
          seen.push(`box:${detail.value}`);
          setA(detail.value);
        },
      }),
      createElement(WarTextArea, {
        value: b,
        onValueChange: (v: string) => {
          seen.push(`area:${v}`);
          setB(v);
        },
      }),
    );
  };
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(() => {
    root.render(createElement(Form));
    return Promise.resolve();
  });
  const textBox = host.querySelector('war-text-box') as HTMLElement & {
    value: string;
  };
  const textArea = host.querySelector('war-text-area') as HTMLElement & {
    value: string;
  };
  await act(() => {
    textBox.dispatchEvent(
      new CustomEvent('war-value-change', { detail: { value: 'hi' } }),
    );
    textArea.dispatchEvent(
      new CustomEvent('war-change', { detail: { value: 'yo' } }),
    );
    return Promise.resolve();
  });
  expect(seen).toEqual(['box:hi', 'area:yo']);
  await act(() => {
    root.unmount();
    return Promise.resolve();
  });
});
