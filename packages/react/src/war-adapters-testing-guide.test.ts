// @vitest-environment jsdom
import { act, createElement as h } from 'react';
import { createRequire } from 'node:module';
import { expect, test, vi } from 'vitest';
import { WarButton } from './generated/WarButton.js';
import { WarSwitch } from './generated/WarSwitch.js';
import { WarTextBox } from './generated/WarTextBox.js';

// The React example of docs/product/testing-consumers.md, with `act` and
// `createRoot` in place of Testing Library's `render`.
const fromSample = createRequire(
  new URL('../../../apps/samples/package.json', import.meta.url).pathname,
);
const fromComponents = createRequire(
  new URL('../../components/package.json', import.meta.url).pathname,
);
const { createRoot } = fromSample('react-dom/client') as {
  createRoot: (container: Element) => {
    render: (node: unknown) => void;
    unmount: () => void;
  };
};
const { screen } = fromComponents('shadow-dom-testing-library') as {
  screen: {
    getByShadowRole: (role: string, options: { name: string }) => HTMLElement;
    getByShadowLabelText: (text: string) => HTMLElement;
  };
};
const { fireEvent } = fromComponents('@testing-library/dom') as {
  fireEvent: {
    click: (node: Element) => void;
    input: (node: Element, init: object) => void;
  };
};

test('the adapters can be queried and driven from a React test in jsdom', async () => {
  (
    globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  for (const source of [
    '../../components/src/components/button/full.js',
    '../../components/src/components/switch/war-switch.js',
    '../../components/src/components/text-box/war-text-box.js',
  ])
    await import(/* @vite-ignore */ source);
  const root = createRoot(
    document.body.appendChild(document.createElement('div')),
  );
  const onClick = vi.fn();
  const onInput = vi.fn();
  const onChange = vi.fn();
  act(() =>
    root.render([
      h(WarButton, { key: 'b', onClick }, 'Save'),
      h(WarTextBox, { key: 't', label: 'Email', onInput }),
      h(
        WarSwitch,
        { key: 's', 'aria-label': 'Email alerts', onChange },
        'Email alerts',
      ),
    ]),
  );
  const button = await vi.waitFor(() =>
    screen.getByShadowRole('button', { name: 'Save' }),
  );
  fireEvent.click(button);
  expect(onClick).toHaveBeenCalledTimes(1);
  fireEvent.input(screen.getByShadowLabelText('Email'), {
    target: { value: 'reader@example.test' },
  });
  expect(onInput).toHaveBeenCalled();
  fireEvent.click(screen.getByShadowRole('switch', { name: 'Email alerts' }));
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
  act(() => root.unmount());
});
