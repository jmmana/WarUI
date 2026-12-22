// @vitest-environment happy-dom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import type { WarRadioGroup as Element } from '@warlockcode/warui';
import { WarRadioGroup } from './generated/WarRadioGroup.js';

HTMLElement.prototype.attachInternals = () =>
  ({
    setFormValue() {},
    setValidity() {},
  }) as unknown as ElementInternals;
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

test('RADI-A10-F02 React passes options and receives changes', async () => {
  await import('@warlockcode/warui');
  const container = document.body.appendChild(document.createElement('div'));
  const onWarChange = vi.fn();
  const root = createRoot(container);
  await act(() => {
    root.render(
      createElement(WarRadioGroup, {
        options: [{ value: 'a' }, { value: 'b' }],
        value: 'a',
        controlled: true,
        onChange: onWarChange,
      }),
    );
    return Promise.resolve();
  });
  const element = container.querySelector('war-radio-group') as Element;
  await element.updateComplete;
  element.shadowRoot?.querySelectorAll('input')[1]?.click();
  expect(onWarChange).toHaveBeenCalledOnce();
  expect(element.value).toBe('a');
  act(() => root.unmount());
}, 120_000); // Importing the whole library is slow when CI runs the full suite.
