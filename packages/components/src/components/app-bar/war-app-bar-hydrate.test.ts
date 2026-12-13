import './war-app-bar-hydrate.js';
import { expect, it } from 'vitest';
import { renderToString } from './app-bar-ssr.js';
import type { WarAppBar } from './war-app-bar.js';

it('APPB-A10-F09 hydrates server nodes in place and synchronizes initial scroll', async () => {
  const items = [{ id: 'home', label: 'Home', href: '/' }];
  const markup = await renderToString({
    brandTitle: 'Acme',
    items,
    showSearch: true,
  });
  const template = document.createElement('template');
  template.innerHTML = markup;
  const bar = template.content.querySelector(
    'war-app-bar',
  ) as unknown as WarAppBar;
  // happy-dom does not parse DSD: emulate only the browser's template adoption.
  function adopt(element: Element): void {
    const dsd = element.querySelector(
      ':scope > template[shadowrootmode]',
    ) as unknown as HTMLTemplateElement | null;
    if (!dsd) return;
    const root = element.shadowRoot ?? element.attachShadow({ mode: 'open' });
    root.append(dsd.content);
    dsd.remove();
    for (const nested of root.querySelectorAll('*')) adopt(nested);
  }
  adopt(bar);
  const header = bar.shadowRoot!.querySelector('header');
  const nav = bar.shadowRoot!.querySelector('nav');
  const frame = document.body.appendChild(document.createElement('div'));
  frame.id = 'hydration-scroll';
  frame.scrollTop = 80;
  frame.append(bar);
  expect(bar.hasUpdated).toBe(false);
  await bar.hydrate({
    brandTitle: 'Acme',
    items,
    showSearch: true,
    scrollTarget: '#hydration-scroll',
    elevateOnScroll: true,
  });
  await bar.updateComplete;
  expect(bar.getState().scrolled).toBe(true);
  expect(bar.shadowRoot!.querySelector('header')).toBe(header);
  expect(bar.shadowRoot!.querySelector('nav')).toBe(nav);
  bar.expandSearch();
  await bar.updateComplete;
  expect(bar.shadowRoot!.activeElement?.tagName).toBe('INPUT');
  frame.remove();
});
