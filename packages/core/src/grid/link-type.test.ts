import { expect, it, vi } from 'vitest';
import { createLinkColumn, inspectLinkUrl } from './link-type.js';

interface Row {
  name: string;
  url?: string | null;
}

it('allows http, https, mailto, tel and relative URLs by default', () => {
  for (const url of [
    'http://a.example/',
    'HTTPS://a.example/',
    'mailto:a@b.example',
    'tel:+123',
    '/detail/1',
    'detail?x=1',
  ])
    expect(inspectLinkUrl(url).allowed).toBe(true);
  expect(inspectLinkUrl('/detail/1')).toMatchObject({ relative: true });
});

it('blocks an obfuscated scheme corpus', () => {
  for (const url of [
    'javascript:alert(1)',
    '  javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java%73cript:alert(1)',
    'java%2573cript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    '\u0001javascript:alert(1)',
    'data:text/html,<script>',
    'vbscript:x',
    'file:///etc/passwd',
    'javascript%3Aalert(1)',
  ])
    expect(inspectLinkUrl(url)).toEqual({ allowed: false, reason: 'protocol' });
});

it('handles empty, very long and custom protocol input', () => {
  expect(inspectLinkUrl('')).toEqual({ allowed: false, reason: 'empty' });
  expect(inspectLinkUrl('   ')).toEqual({ allowed: false, reason: 'empty' });
  expect(inspectLinkUrl(undefined)).toEqual({
    allowed: false,
    reason: 'empty',
  });
  expect(inspectLinkUrl(5)).toEqual({ allowed: false, reason: 'invalid' });
  expect(inspectLinkUrl(`https://a.example/${'x'.repeat(9000)}`)).toEqual({
    allowed: false,
    reason: 'too-long',
  });
  expect(inspectLinkUrl('https://a.example/', ['mailto']).allowed).toBe(false);
  expect(inspectLinkUrl('ftp://a.example/', ['ftp:']).allowed).toBe(true);
});

it('never creates an href for a blocked URL and shows an indicator', () => {
  const cell = document.createElement('td');
  const onBlocked = vi.fn();
  const column = createLinkColumn<Row>({
    hrefField: 'url',
    linkText: (r) => r.name,
    onBlocked,
  });
  expect(
    column.renderCell(cell, { name: 'Evil', url: 'javascript:alert(1)' }),
  ).toBeUndefined();
  expect(cell.querySelector('[href]')).toBeNull();
  expect(cell.textContent).toBe('Evil (blocked link)');
  expect(onBlocked).toHaveBeenCalledWith({
    value: 'javascript:alert(1)',
    reason: 'protocol',
  });
  const quiet = createLinkColumn<Row>({
    hrefField: 'url',
    linkText: (r) => r.name,
    showBlockedIndicator: false,
  });
  quiet.renderCell(cell, { name: 'Evil', url: 'data:x' });
  expect(cell.textContent).toBe('Evil');
  quiet.renderCell(cell, { name: 'None', url: '' });
  expect(cell.textContent).toBe('None');
  expect(onBlocked).toHaveBeenCalledTimes(1);
});

it('uses an href builder before hrefField and writes text literally', () => {
  const cell = document.createElement('td');
  const column = createLinkColumn<Row>({
    href: (r) => `/c/${r.name}`,
    hrefField: 'url',
    linkText: () => '<b>x</b>',
  });
  const a = column.renderCell(cell, { name: 'a', url: 'https://x.example/' });
  expect(a?.getAttribute('href')).toBe('/c/a');
  expect(a?.textContent).toBe('<b>x</b>');
  expect(a?.hasAttribute('target')).toBe(false);
});

it('adds rel and hidden text for new tabs', () => {
  const cell = document.createElement('td');
  const column = createLinkColumn<Row>({
    hrefField: 'url',
    linkText: 'Site',
    target: '_blank',
  });
  const a = column.renderCell(cell, { name: 'a', url: 'https://x.example/' });
  expect(a?.getAttribute('target')).toBe('_blank');
  expect(a?.getAttribute('rel')).toBe('noopener noreferrer');
  expect(a?.textContent).toContain('(opens in new tab)');
});

it('intercepts plain clicks in router mode and keeps native behaviour for modified clicks', () => {
  const cell = document.createElement('td');
  const navigate = vi.fn();
  const onLinkClick = vi.fn();
  const column = createLinkColumn<Row>({
    hrefField: 'url',
    linkText: 'Go',
    routerAdapter: { navigate },
    onLinkClick,
  });
  const a = column.renderCell(cell, { name: 'a', url: '/x' })!;
  const plain = new MouseEvent('click', { cancelable: true, bubbles: true });
  a.dispatchEvent(plain);
  expect(plain.defaultPrevented).toBe(true);
  expect(navigate).toHaveBeenCalledWith('/x', { name: 'a', url: '/x' });
  for (const init of [
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { button: 1 },
  ]) {
    const event = new MouseEvent('click', {
      cancelable: true,
      bubbles: true,
      ...init,
    });
    a.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  }
  expect(navigate).toHaveBeenCalledTimes(1);
  expect(onLinkClick).toHaveBeenCalledTimes(5);
  const calls = onLinkClick.mock.calls as unknown as [{ routed: boolean }][];
  expect(calls[0]?.[0].routed).toBe(true);
  expect(calls[1]?.[0].routed).toBe(false);
});

it('activates the link with Enter on the cell', () => {
  const cell = document.createElement('td');
  document.body.append(cell);
  const onLinkClick = vi.fn();
  const column = createLinkColumn<Row>({
    hrefField: 'url',
    linkText: 'Go',
    onLinkClick,
  });
  column
    .renderCell(cell, { name: 'a', url: '/x' })
    ?.addEventListener('click', (e) => e.preventDefault());
  const enter = new KeyboardEvent('keydown', {
    key: 'Enter',
    cancelable: true,
  });
  cell.dispatchEvent(enter);
  expect(
    column.handleCellKeydown(
      Object.defineProperty(enter, 'target', { value: cell }),
      cell,
    ),
  ).toBe(true);
  expect(onLinkClick).toHaveBeenCalledTimes(1);
  const other = new KeyboardEvent('keydown', { key: 'a' });
  expect(column.handleCellKeydown(other, cell)).toBe(false);
  cell.remove();
});
