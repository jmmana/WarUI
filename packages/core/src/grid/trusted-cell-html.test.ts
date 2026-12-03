import { expect, it, vi } from 'vitest';
import {
  createGridHtmlRenderer,
  createGridHtmlSanitizer,
} from './trusted-cell-html.js';

it('retains allowed semantic markup and removes blocked elements and attributes', () => {
  const cell = document.createElement('td');
  const onSanitized = vi.fn();
  const render = createGridHtmlRenderer({
    sanitizer: createGridHtmlSanitizer(),
    onSanitized,
  });
  render(
    cell,
    '<strong title="Info" onclick="">Safe <em>text</em></strong><script>0</script><iframe></iframe><svg><circle /></svg>',
    'html',
  );
  expect(cell.querySelector('strong')?.getAttribute('title')).toBe('Info');
  expect(cell.querySelector('em')?.textContent).toBe('text');
  expect(cell.querySelector('script, iframe, svg, [onclick]')).toBeNull();
  expect(onSanitized).toHaveBeenCalledWith({
    removedNodes: 3,
    removedAttributes: 1,
  });
});

it('renders literal text when the sanitizer is missing or throws', () => {
  const cell = document.createElement('td');
  const onWarning = vi.fn();
  const markup = '<strong>literal</strong>';
  const fallback = createGridHtmlRenderer({ onWarning });
  fallback(cell, markup, 'html');
  fallback(cell, markup, 'html');
  expect(cell.children).toHaveLength(0);
  expect(cell.textContent).toBe(markup);
  expect(onWarning).toHaveBeenCalledTimes(1);
  createGridHtmlRenderer({
    onWarning,
    sanitizer: () => {
      throw new TypeError('failed');
    },
  })(cell, markup, 'html');
  expect(cell.textContent).toBe(markup);
  expect(onWarning).toHaveBeenCalledTimes(2);
});
