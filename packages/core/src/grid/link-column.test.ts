import { expect, it, vi } from 'vitest';
import { inspectGridUrl, renderGridLink } from './link-column.js';
import { createGridCellTemplate } from './cell-template.js';

const base = 'https://example.org/app/';
it('restricts navigation to the parsed protocol, origin and normalized host', () => {
  const policy = {
    allowRelative: true,
    allowedHosts: ['example.org', '*.example.com', 'bücher.example'],
  };
  expect(
    inspectGridUrl(' HTTPS://catalog.example.com/item ', base, policy).allowed,
  ).toBe(true);
  expect(inspectGridUrl('/item', base, policy).allowed).toBe(true);
  expect(inspectGridUrl('https://bücher.example/', base, policy).allowed).toBe(
    true,
  );
  expect(inspectGridUrl('https://example.com/', base, policy)).toEqual({
    allowed: false,
    reason: 'host',
  });
  expect(inspectGridUrl('//other.example/', base, policy)).toEqual({
    allowed: false,
    reason: 'relative',
  });
  expect(inspectGridUrl('https://user@example.org/', base, policy)).toEqual({
    allowed: false,
    reason: 'credentials',
  });
  expect(inspectGridUrl('data:text/plain,literal', base, policy)).toEqual({
    allowed: false,
    reason: 'protocol',
  });
  expect(inspectGridUrl('http:\t//example.org', base, policy)).toEqual({
    allowed: false,
    reason: 'invalid',
  });
});

it('renders blocked URLs as text in link cells and omits unsafe template URLs', () => {
  const cell = document.createElement('td');
  const onUrlBlocked = vi.fn();
  expect(
    renderGridLink(cell, 'javascript:', 'Display', { onUrlBlocked }),
  ).toBeUndefined();
  expect(cell.querySelector('a')).toBeNull();
  expect(cell.textContent).toBe('Display (blocked link)');
  const template = createGridCellTemplate(
    { tag: 'a', bind: 'Help', attrs: { href: { field: 'url' } } },
    { onUrlBlocked },
  );
  expect(
    template(document, { url: 'data:text/plain,blocked' }).hasAttribute('href'),
  ).toBe(false);
  expect(
    template(document, { url: 'https://example.org/' }).getAttribute('href'),
  ).toBe('https://example.org/');
  expect(onUrlBlocked).toHaveBeenCalledTimes(2);
});
