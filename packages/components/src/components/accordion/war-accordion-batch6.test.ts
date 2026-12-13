import { afterEach, expect, it } from 'vitest';
import './war-accordion.js';
import { WarTheme } from './accordion-theme.js';
import type { WarAccordion } from './war-accordion.js';

afterEach(() => {
  for (const name of WarTheme.names()) WarTheme.unregister(name);
});

it('ACCO-A08-F21 exports DTCG and CSS, overridden-only', () => {
  WarTheme.register('brandx', {
    extends: 'light',
    tokens: { '--war-color-surface': '#123456' },
  });
  const dtcg = JSON.parse(WarTheme.export('brandx', 'dtcg')) as Record<
    string,
    { $value: string; $type: string }
  >;
  expect(dtcg['war-color-surface']).toEqual({
    $value: '#123456',
    $type: 'color',
  });
  const css = WarTheme.export('brandx', 'css');
  expect(css).toContain('--war-color-surface: #123456;');
  const diff = JSON.parse(
    WarTheme.export('brandx', 'dtcg', { overriddenOnly: true }),
  ) as Record<string, unknown>;
  expect(Object.keys(diff)).toEqual(['war-color-surface']);
});

async function settle(el: WarAccordion): Promise<void> {
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  await el.updateComplete;
}
async function mountGrouped(
  extra: Partial<WarAccordion> = {},
): Promise<WarAccordion> {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.items = [
    { value: 'a', header: 'Profile', group: 'account' },
    { value: 'b', header: 'Email', group: 'notifications' },
    { value: 'c', header: 'Password', group: 'account' },
    { value: 'd', header: 'Misc' },
  ];
  Object.assign(el, extra);
  document.body.append(el);
  await settle(el);
  return el;
}
const sectionOf = (el: WarAccordion) =>
  [...el.shadowRoot!.querySelectorAll('.section')].map((n) =>
    n.textContent.trim(),
  );

it('ACCO-A09-F09 groups items into sections with Other, collapse and event', async () => {
  const el = await mountGrouped({
    groups: [
      { id: 'account', label: 'Account' },
      { id: 'notifications', label: 'Notifications' },
    ],
    sectionCollapsible: true,
    showSectionCounts: true,
  });
  expect(sectionOf(el)).toEqual([
    'Account (2)',
    'Notifications (1)',
    'Other (1)',
  ]);
  const heading = el.shadowRoot!.querySelector('.section')!;
  expect(heading.getAttribute('aria-level')).toBe('3');
  const seen: unknown[] = [];
  el.addEventListener('war-section-toggle', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.toggleSection('notifications');
  await settle(el);
  expect(seen).toEqual([{ id: 'notifications', collapsed: true }]);
  const email = el.getItems().find((i) => i.value === 'b')!;
  expect(email.hasAttribute('data-section-collapsed')).toBe(true);
  el.groupOrder = 'alphabetical';
  el.groups = [];
  el.groupBy = (entry) => entry.group as string;
  await settle(el);
  expect(sectionOf(el)[0]).toContain('account');
  el.groupBy = undefined;
  await settle(el);
  expect(sectionOf(el)).toEqual([]);
});

it('ACCO-A09-F10 hides empty sections, opens matching collapsed ones and counts', async () => {
  const el = await mountGrouped({
    groups: [{ id: 'account' }, { id: 'notifications' }],
    sectionCollapsible: true,
    collapsedSections: ['notifications'],
    sectionMatchCount: true,
  });
  el.searchQuery = 'email';
  await settle(el);
  await settle(el);
  expect(sectionOf(el)).toEqual(['notifications (1)']);
  const email = el.getItems().find((i) => i.value === 'b')!;
  expect(email.hasAttribute('data-section-collapsed')).toBe(false);
  el.hideEmptySections = false;
  await settle(el);
  expect(sectionOf(el)[0]).toContain('account (0)');
  expect(el.shadowRoot!.querySelector('.section-empty')).not.toBeNull();
  el.searchQuery = '';
  await settle(el);
  await settle(el);
  expect(email.hasAttribute('data-section-collapsed')).toBe(true);
});
