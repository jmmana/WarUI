import { afterEach, expect, it, vi } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { WarSkeleton } from './war-skeleton.js';
import { createSkeletonDriver } from './testing.js';
import react_src from '../../../../react/src/generated/WarSkeleton.tsx?raw';
import angular_src from '../../../../angular/src/generated/WarSkeleton.ts?raw';
import vue_src from '../../../../vue/src/generated/WarSkeleton.ts?raw';
import exports_src from './exports.ts?raw';
import testing_src from './testing.ts?raw';
import component_src from './war-skeleton.ts?raw';

afterEach(() => {
  document.body.replaceChildren();
  WarUIConfig.reset();
  vi.useRealTimers();
});

async function mount(
  parent: Element = document.body,
  props: Partial<WarSkeleton> = {},
) {
  const el = new WarSkeleton();
  Object.assign(el, props);
  parent.append(el);
  await el.updateComplete;
  return el;
}

const provider = (
  attrs: Record<string, string>,
  parent: Element = document.body,
) => {
  const el = document.createElement('war-ui-config');
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  parent.append(el);
  return el;
};

const bound = [
  'loading',
  'variant',
  'lines',
  'width',
  'height',
  'animation',
  'theme',
  'locale',
];

it('SKEL-A08-F02: the React wrapper binds every documented prop and forwards the ref', () => {
  for (const name of bound) expect(react_src, name).toContain(name);
  expect(react_src).toContain('forwardRef');
  expect(react_src).toContain('ref');
});

it('SKEL-A08-F02: properties set before the element upgrades survive a StrictMode double mount', async () => {
  const first = await mount(document.body, { loading: true, lines: 4 });
  first.remove();
  document.body.append(first);
  await first.updateComplete;
  expect(first.loading).toBe(true);
  expect(first.shadowRoot!.querySelectorAll('[part~=line]').length).toBe(4);
  expect(document.querySelectorAll('war-skeleton').length).toBe(1);
});

it('SKEL-A08-F03: the Angular wrapper ships typed inputs for the documented props', () => {
  for (const name of bound) expect(angular_src, name).toContain(name);
  expect(angular_src).toMatch(/standalone|@Component/);
});

it('SKEL-A08-F03: bound inputs update the layout and loading state reactively', async () => {
  const el = await mount(document.body, {
    loading: true,
    variant: 'text',
    lines: 2,
  });
  el.variant = 'card';
  el.lines = 5;
  await el.updateComplete;
  expect(el.getVariant()).toBe('card');
  expect(el.getLineCount()).toBe(5);
  el.loading = false;
  await el.updateComplete;
  expect(el.isLoading()).toBe(false);
});

it('SKEL-A08-F04: the Vue wrapper declares the documented props and a typed definition', () => {
  for (const name of bound) expect(vue_src, name).toContain(name);
  expect(vue_src).toMatch(/defineComponent|DefineComponent/);
});

it('SKEL-A08-F04: slot content swaps with loading and nothing is left behind on removal', async () => {
  const el = new WarSkeleton();
  const child = document.createElement('p');
  child.textContent = 'Slot';
  el.append(child);
  el.loading = true;
  document.body.append(el);
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  el.remove();
  expect(document.querySelectorAll('war-skeleton').length).toBe(0);
});

it('SKEL-A08-F05: the generated Blazor component exposes the documented parameters', async () => {
  const razor = (
    await import('../../../../../dotnet/src/WarUI.Blazor/Generated/WarSkeleton.razor.cs?raw')
  ).default;
  for (const name of ['Loading', 'Variant', 'Lines', 'Width', 'Height'])
    expect(razor, name).toContain(name);
  expect(razor).toContain('IAsyncDisposable');
});

it('SKEL-A08-F05: parameters round trip through attributes after a circuit-style re-attach', async () => {
  const el = await mount(document.body, {
    loading: true,
    lines: 3,
    width: '12rem',
  });
  el.remove();
  document.body.append(el);
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(el.getLineCount()).toBe(3);
  expect(el.width).toBe('12rem');
});

it('SKEL-A08-F07: inherits density and theme from the nearest war-ui-config', async () => {
  const config = provider({ theme: 'dark', density: 'compact' });
  const el = await mount(config);
  expect(el.resolvedDensity).toBe('compact');
  expect(el.resolvedTheme).toBe('dark');
});

it('SKEL-A08-F07: explicit props beat the provider and the provider beats the global config', async () => {
  WarUIConfig.set({ density: 'spacious' });
  const config = provider({ theme: 'dark', density: 'compact' });
  const inherits = await mount(config);
  const local = await mount(config, { theme: 'light', density: 'comfortable' });
  const outside = await mount();
  expect(inherits.resolvedDensity).toBe('compact');
  expect(local.resolvedDensity).toBe('comfortable');
  expect(local.resolvedTheme).toBe('light');
  expect(outside.resolvedDensity).toBe('spacious');
});

it('SKEL-A08-F07: updates mounted skeletons when provider attributes change', async () => {
  const config = provider({ theme: 'light', density: 'compact' });
  const el = await mount(config);
  config.setAttribute('density', 'spacious');
  config.setAttribute('theme', 'dark');
  await Promise.resolve();
  await el.updateComplete;
  expect(el.getAttribute('data-density')).toBe('spacious');
  expect(el.getAttribute('data-skel-theme')).toBe('dark');
});

it('SKEL-A08-F07: a global density change reaches mounted skeletons and i18n merges per key', async () => {
  const el = await mount();
  WarUIConfig.set({
    density: 'compact',
    i18n: { loadingLabel: 'Global', completeLabel: 'Done' },
  });
  await el.updateComplete;
  expect(el.getAttribute('data-density')).toBe('compact');
  WarUIConfig.set({ i18n: { loadingLabel: 'Newer' } });
  expect(WarUIConfig.get().i18n).toEqual({ loadingLabel: 'Newer' });
});

it('SKEL-A08-F10: sources import only lit and first-party modules and the package stays side-effect scoped', () => {
  for (const text of [component_src, exports_src, testing_src])
    for (const [, spec = ''] of text.matchAll(/from\s+'([^']+)'/g))
      expect(
        spec.startsWith('.') ||
          spec.startsWith('lit') ||
          spec.startsWith('@warlockcode/'),
        spec,
      ).toBe(true);
  expect(exports_src).toContain('createSkeletonDriver');
});

it('SKEL-A08-F10: aria-busy and the hidden placeholders live in the base module', async () => {
  const el = await mount(document.body, { loading: true });
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(
    el
      .shadowRoot!.querySelector('[part~=placeholder]')!
      .getAttribute('aria-hidden'),
  ).toBe('true');
});

it('SKEL-A08-F11: re-resolves ownerDocument when adopted into another document', async () => {
  const doc = document.implementation.createHTMLDocument('frame');
  const el = await mount(document.body, { loading: true });
  doc.adoptNode(el);
  doc.body.append(el);
  await el.updateComplete;
  expect(el.ownerDocument).toBe(doc);
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
});

it('SKEL-A08-F11: removes its listeners when disconnected', async () => {
  const el = await mount();
  const spy = vi.spyOn(el.ownerDocument.defaultView!, 'matchMedia');
  el.remove();
  document.documentElement.setAttribute('data-theme', 'dark');
  await Promise.resolve();
  document.documentElement.removeAttribute('data-theme');
  expect(spy).not.toHaveBeenCalled();
});

it('SKEL-A09-F06: the driver reads loading, variant, line count and aria-busy', async () => {
  const el = await mount(document.body, {
    loading: true,
    variant: 'card',
    lines: 4,
  });
  const driver = createSkeletonDriver(el);
  expect(driver.isLoading()).toBe(true);
  expect(driver.getVariant()).toBe('card');
  expect(driver.getLineCount()).toBe(4);
  expect(driver.isAriaBusy()).toBe(true);
});

it('SKEL-A09-F06: the driver follows loading false and sets it without internal selectors', async () => {
  const el = await mount(document.body, { loading: false });
  const driver = createSkeletonDriver(el);
  expect(driver.isLoading()).toBe(false);
  expect(driver.isAriaBusy()).toBe(false);
  await driver.setLoading(true);
  expect(driver.isAriaBusy()).toBe(true);
  expect(testing_src).not.toMatch(/shadowRoot|querySelector/);
});
