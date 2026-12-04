import { afterEach, expect, it, vi } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { externalImports, ratingBundleAudit } from './bundle-audit.js';
import { WarRating } from './war-rating.js';
import war_rating_src from './war-rating.ts?raw';
import rating_value_src from './rating-value.ts?raw';
import rating_locale_src from './rating-locale.ts?raw';
import rating_config_src from './rating-config.ts?raw';
import bundle_audit_src from './bundle-audit.ts?raw';
import testing_src from './testing.ts?raw';
import exports_src from './exports.ts?raw';

const runtime: [string, string][] = [
  ['./war-rating.ts', war_rating_src],
  ['./rating-value.ts', rating_value_src],
  ['./rating-locale.ts', rating_locale_src],
  ['./rating-config.ts', rating_config_src],
  ['./bundle-audit.ts', bundle_audit_src],
  ['./testing.ts', testing_src],
  ['./exports.ts', exports_src],
];

afterEach(() => {
  document.body.replaceChildren();
  WarUIConfig.reset();
  vi.useRealTimers();
});

async function mount(parent: Element = document.body, attrs = {}) {
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  parent.append(el);
  await el.updateComplete;
  return el;
}

function provider(
  attrs: Record<string, string>,
  parent: Element = document.body,
) {
  const el = document.createElement('war-ui-config');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent.append(el);
  return el;
}

const base = (el: WarRating) =>
  el.shadowRoot!.querySelector<HTMLElement>('.base')!;

// F10
it('RATI-A08-F10: imports no third-party package at runtime', () => {
  expect(runtime.length).toBeGreaterThan(3);
  const found = new Set<string>();
  for (const [, text] of runtime)
    for (const name of externalImports(text)) found.add(name);
  expect([...found].filter((name) => name !== 'lit')).toEqual([]);
  expect(ratingBundleAudit.thirdParty).toEqual([]);
  expect([...found]).toEqual([...ratingBundleAudit.platform]);
});

it('RATI-A08-F10: pure modules have no top-level side effects', () => {
  for (const name of ratingBundleAudit.pure) {
    const entry = runtime.find(
      ([file]) => file === `./${name.replace('.js', '.ts')}`,
    );
    expect(entry, name).toBeDefined();
    expect(entry![1]).not.toMatch(
      /^(customElements|defineWarElement|document\.|window\.)/m,
    );
  }
  expect(
    externalImports("import { a } from 'x/y';\nexport * from '@scope/pkg/z';"),
  ).toEqual(['@scope/pkg', 'x']);
});

it('RATI-A08-F10: keyboard, half steps and ARIA live in the base module', async () => {
  const el = new WarRating();
  el.allowHalf = true;
  document.body.append(el);
  await el.updateComplete;
  base(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
  await el.updateComplete;
  expect(el.getValue()).toBe(0.5);
  expect(base(el).getAttribute('role')).toBe('slider');
});

// F11
it('RATI-A08-F11: re-resolves ownerDocument when adopted into another document', async () => {
  const doc = document.implementation.createHTMLDocument('frame');
  const el = await mount();
  el.setValue(2);
  doc.adoptNode(el);
  doc.body.append(el);
  await el.updateComplete;
  expect(el.ownerDocument).toBe(doc);
  expect(el.isConnected).toBe(true);
  expect(el.getValue()).toBe(2);
  expect(el.shadowRoot!.querySelectorAll('.item').length).toBe(5);
  el.setValue(4);
  await el.updateComplete;
  expect(base(el).getAttribute('aria-valuenow')).toBe('4');
});

it('RATI-A08-F11: removes its listeners when disconnected', async () => {
  const el = await mount();
  const spy = vi.spyOn(el.ownerDocument.defaultView!, 'matchMedia');
  el.remove();
  document.documentElement.setAttribute('data-theme', 'dark');
  await Promise.resolve();
  document.documentElement.removeAttribute('data-theme');
  expect(spy).not.toHaveBeenCalled();
  document.body.append(el);
  await el.updateComplete;
  expect(spy).toHaveBeenCalled();
});

// F12
it('RATI-A08-F12: inherits theme and density from the nearest war-ui-config', async () => {
  const config = provider({ theme: 'dark', density: 'compact' });
  const el = await mount(config);
  expect(base(el).dataset.density).toBe('compact');
  expect(base(el).dataset.themeResolved).toBe('dark');
});

it('RATI-A08-F12: explicit props beat provider, provider beats the global config', async () => {
  WarUIConfig.set({ density: 'spacious', locale: 'fr' });
  const config = provider({ theme: 'dark', density: 'compact', locale: 'es' });
  const inherits = await mount(config);
  const local = new WarRating();
  local.theme = 'light';
  local.density = 'comfortable';
  config.append(local);
  await local.updateComplete;
  expect(base(inherits).dataset.density).toBe('compact');
  expect(inherits.resolvedLocale).toBe('es');
  expect(base(local).dataset.density).toBe('comfortable');
  expect(base(local).dataset.themeResolved).toBe('light');
  const outside = await mount();
  expect(base(outside).dataset.density).toBe('spacious');
  expect(outside.resolvedLocale).toBe('fr');
});

it('RATI-A08-F12: updates mounted ratings when attributes change', async () => {
  const config = provider({ density: 'compact', theme: 'light' });
  const el = await mount(config);
  config.setAttribute('density', 'spacious');
  config.setAttribute('theme', 'dark');
  await el.updateComplete;
  expect(base(el).dataset.density).toBe('spacious');
  expect(base(el).dataset.themeResolved).toBe('dark');
  config.setAttribute('respect-reduced-motion', 'false');
  expect(el.resolvedRespectReducedMotion).toBe(false);
});

it('RATI-A08-F12: nested providers override and i18n merges key by key', async () => {
  WarUIConfig.set({ i18n: { ratingField: 'Global field' } });
  const outer = provider({ density: 'compact' }) as HTMLElement & {
    i18n: Record<string, string>;
  };
  outer.i18n = { ratingField: 'Outer field', ratingScore: 'Outer score' };
  const inner = provider({ density: 'spacious' }, outer) as typeof outer;
  inner.i18n = { ratingField: 'Inner field' };
  const el = await mount(inner);
  expect(base(el).dataset.density).toBe('spacious');
  const label = base(el).getAttribute('aria-label');
  expect(label).toContain('Inner field');
  const sibling = await mount(outer);
  expect(base(sibling).getAttribute('aria-label')).toContain('Outer field');
  expect(base(sibling).dataset.density).toBe('compact');
});

it('RATI-A08-F12: propagates locale and respectReducedMotion', async () => {
  const config = provider({ locale: 'es', 'respect-reduced-motion': 'false' });
  const el = await mount(config);
  expect(el.resolvedLocale).toBe('es');
  expect(el.resolvedRespectReducedMotion).toBe(false);
  expect(base(el).hasAttribute('data-keep-motion')).toBe(true);
});
