import { expect, it, vi } from 'vitest';
import { renderGridLink } from './link-column.js';

it('hardens new tabs and reports the canonical destination', () => {
  const cell = document.createElement('td');
  const activate = vi.fn(() => false);
  const anchor = renderGridLink(
    cell,
    'https://bücher.example/',
    'Trusted portal',
    {
      linkPolicy: { target: '_blank', rel: 'nofollow opener', showHost: true },
      onExternalLinkActivate: activate,
    },
  );
  expect(anchor?.rel.split(' ')).toEqual([
    'nofollow',
    'noopener',
    'noreferrer',
  ]);
  expect(anchor?.textContent).toBe('Trusted portal (xn--bcher-kva.example)');
  const event = new MouseEvent('auxclick', { cancelable: true, button: 1 });
  anchor?.dispatchEvent(event);
  expect(activate).toHaveBeenCalledTimes(1);
  expect(event.defaultPrevented).toBe(true);
});
