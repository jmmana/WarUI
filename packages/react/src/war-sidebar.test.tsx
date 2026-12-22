// @vitest-environment happy-dom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test, vi } from 'vitest';
import type { WarSidebar as Element } from '@warlockcode/warui';
import { WarSidebar } from './generated/WarSidebar.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

test('SIDE-A10-F02 React passes items and receives navigation', async () => {
  await import('@warlockcode/warui');
  const container = document.body.appendChild(document.createElement('div'));
  const onNavigate = vi.fn((event: Event) => event.preventDefault());
  const root = createRoot(container);
  await act(() => {
    root.render(
      createElement(WarSidebar, {
        items: [{ id: 'a', label: 'A', href: '#a' }],
        onNavigate,
      }),
    );
    return Promise.resolve();
  });
  const element = container.querySelector('war-sidebar') as Element;
  await element.updateComplete;
  element.shadowRoot?.querySelector('a')?.click();
  expect(onNavigate).toHaveBeenCalledOnce();
  act(() => root.unmount());
}, 120_000); // Importing the whole library is slow when CI runs the full suite.
