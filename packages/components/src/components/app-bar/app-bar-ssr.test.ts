// @vitest-environment node
import { expect, it } from 'vitest';
import { renderToString } from './app-bar-ssr.js';

it('APPB-A06-F06 renders semantic localized DSD without browser globals', async () => {
  expect(typeof window).toBe('undefined');
  expect(typeof document).toBe('undefined');
  const markup = await renderToString({
    brandTitle: 'Acme <team>',
    lang: 'es',
    showSearch: true,
    items: [{ id: 'home', label: 'Inicio', href: '/home' }],
    currentHref: '/home',
    actions: [{ id: 'save', label: 'Guardar' }],
  });
  expect(markup).toContain('shadowrootmode="open"');
  expect(markup).toContain('<header');
  expect(markup).toContain('role="banner"');
  expect(markup).toContain('<nav');
  expect(markup).toContain('href="/home"');
  expect(markup).toContain('aria-current="page"');
  expect(markup).toContain('Acme &lt;team&gt;');
  expect(markup).toContain('Guardar');
  expect(markup).toContain('type="search"');
  expect(markup).toContain('min-block-size: var(--_height)');
});
