import { act, createElement } from 'react';
import { createRequire } from 'node:module';
import { expect, it, vi } from 'vitest';
import '@warlockcode/warui';
import { WarSelect } from './index.js';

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

type Live = HTMLElement & {
  getValue(): unknown;
  updateComplete: Promise<boolean>;
};

it('SELE-A25-F03 supports controlled and uncontrolled React usage', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const onChange = vi.fn();
  const options = ['Apple', 'Cherry'];
  act(() => {
    root.render(
      createElement(
        'div',
        null,
        createElement(WarSelect, { options, value: 'Apple', onChange }),
        createElement(WarSelect, { options, defaultValue: 'Apple' }),
      ),
    );
  });
  const [controlled, free] = [...host.querySelectorAll<Live>('war-select')];
  for (const element of [controlled!, free!]) {
    await element.updateComplete;
    const shadow = element.shadowRoot!;
    await act(async () => {
      shadow.querySelector<HTMLElement>('[role=combobox]')!.click();
      await element.updateComplete;
      shadow.querySelectorAll<HTMLElement>('[role=option]')[1]!.click();
    });
  }
  expect(onChange).toHaveBeenCalledOnce();
  expect(controlled!.getValue()).toBe('Apple');
  expect(free!.getValue()).toBe('Cherry');
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
