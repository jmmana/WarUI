import { expect, it } from 'vitest';
import './war-app-bar.js';
import type { WarAppBar } from './war-app-bar.js';
it('APPB-A10-F05 replaces route metadata and renders current breadcrumbs with a title', async () => {
  const bar = document.body.appendChild(
    document.createElement('war-app-bar'),
  ) as unknown as WarAppBar;
  bar.headingLevel = 1;
  bar.setPageMeta({
    pageTitle: 'Members',
    breadcrumbs: [
      { label: 'Projects', href: '/projects' },
      { label: 'Members', href: '/members' },
    ],
    saveStatus: 'saved',
  });
  await bar.updateComplete;
  expect(bar.shadowRoot?.querySelector('h1')?.textContent).toContain('Members');
  expect(
    bar.shadowRoot?.querySelector('[part="breadcrumbs"] [aria-current="page"]')
      ?.textContent,
  ).toBe('Members');
  bar.setPageMeta({ pageTitle: 'Settings' });
  await bar.updateComplete;
  expect(bar.breadcrumbs).toEqual([]);
  expect(bar.saveStatus).toBe('');
  expect(bar.shadowRoot?.querySelector('[part="breadcrumbs"]')).toBeNull();
  bar.remove();
});
