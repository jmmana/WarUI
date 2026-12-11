import { expect, test, vi } from 'vitest';
import { WarButtonIconRegistry } from './button-sprite.js';

test('BUTT-A11-F13 definitions are shared across roots and references remain decorative', () => {
  const registry = WarButtonIconRegistry.forDocument(document, 'dedupe');
  registry.registerIcons({ add: { path: 'M2 12H22M12 2V22' } });
  for (let i = 0; i < 20; i++) document.body.append(registry.iconRef('add'));
  expect(document.querySelectorAll('#dedupe-add path')).toHaveLength(1);
  expect(document.querySelectorAll('use[href="#dedupe-add"]')).toHaveLength(20);
  expect(registry.iconRef('add').getAttribute('aria-hidden')).toBe('true');
  expect(registry.iconRef('add').getAttribute('focusable')).toBe('false');
  expect(document.querySelector('#dedupe-add path')?.getAttribute('fill')).toBe(
    'currentColor',
  );
  expect(WarButtonIconRegistry.forDocument(document, 'dedupe')).toBe(registry);
  expect(() => registry.registerIcons({ add: { path: 'M0 0' } })).toThrow(
    'Conflicting',
  );
});

test('BUTT-A11-F13 external same-origin URLs work and unsafe origins fall back locally', () => {
  const registry = WarButtonIconRegistry.forDocument(document, 'external');
  registry.registerIcons({ add: { path: 'M2 12H22' } });
  const sameOrigin = new URL('/icons.svg', document.baseURI).href;
  expect(
    registry
      .iconRef('add', { external: sameOrigin })
      .querySelector('use')
      ?.getAttribute('href'),
  ).toBe(`${sameOrigin}#external-add`);
  const warn = vi.fn();
  const fallback = registry.iconRef('add', {
    external: 'https://other.invalid/icons.svg',
    warn,
  });
  expect(warn).toHaveBeenCalledOnce();
  expect(fallback.querySelector('use')?.getAttribute('href')).toBe(
    '#external-add',
  );
});
