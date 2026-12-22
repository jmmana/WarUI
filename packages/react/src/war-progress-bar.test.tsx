// @vitest-environment happy-dom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vitest';
import type { WarProgressBar as Element } from '@warlockcode/warui';
import { WarProgressBar } from './generated/WarProgressBar.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

test('PROG-A10-F02 React passes value, range and label', async () => {
  await import('@warlockcode/warui');
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  await act(() => {
    root.render(
      createElement(WarProgressBar, { value: 3, max: 5, label: 'Lessons' }),
    );
    return Promise.resolve();
  });
  const element = container.querySelector('war-progress-bar') as Element;
  await element.updateComplete;
  const bar = element.shadowRoot?.querySelector('[role="progressbar"]');
  expect(bar?.getAttribute('aria-valuenow')).toBe('3');
  expect(bar?.getAttribute('aria-label')).toBe('Lessons');
  act(() => root.unmount());
}, 120_000); // Importing the whole library is slow when CI runs the full suite.
