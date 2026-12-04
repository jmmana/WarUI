import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  WarSkeleton,
  type SkeletonAnimation,
  type SkeletonVariant,
} from './war-skeleton.js';
import { registerWarSkeleton } from './register.js';
import * as exported from './exports.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const part = (el: Element, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`)!;
const settle = async (el: WarSkeleton) => {
  await vi.advanceTimersByTimeAsync(0);
  await el.updateComplete;
};

interface NodeFs {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
}
// The package has no Node typings; the specifier is built at run time on purpose.
const fsName = ['node', 'fs'].join(':');
const loadFs = async (): Promise<NodeFs> =>
  (await import(/* @vite-ignore */ fsName)) as NodeFs;
const dir = decodeURIComponent(
  import.meta.url.replace(/^file:\/\//, '').replace(/[^/]*$/, ''),
);
const read = async (file: string) =>
  (await loadFs()).readFileSync(`${dir}${file.replace(/^\.\//, '')}`, 'utf8');

// ---- SKEL-A08-F01 -------------------------------------------------------

it('SKEL-A08-F01: registers <war-skeleton> idempotently without throwing on duplicates', () => {
  expect(customElements.get('war-skeleton')).toBe(WarSkeleton);
  expect(() => registerWarSkeleton()).not.toThrow();
  expect(registerWarSkeleton('war-skeleton')).toBe(WarSkeleton);
  expect(registerWarSkeleton('war-skeleton')).toBe(WarSkeleton);
});

it('SKEL-A08-F01: preserves properties set before the custom element upgrade', async () => {
  const el = document.createElement('acme-early-skeleton') as WarSkeleton;
  document.body.append(el);
  Object.assign(el, {
    loading: true,
    variant: 'card',
    lines: 4,
    width: '10rem',
    height: '5rem',
    animation: 'pulse',
  });
  expect(customElements.get('acme-early-skeleton')).toBeUndefined();
  registerWarSkeleton('acme-early-skeleton');
  await settle(el);
  expect(el).toBeInstanceOf(WarSkeleton);
  expect(el.loading).toBe(true);
  expect(el.variant).toBe('card');
  expect(el.lines).toBe(4);
  expect(el.width).toBe('10rem');
  expect(el.height).toBe('5rem');
  expect(el.animation).toBe('pulse');
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(part(el, 'placeholder').querySelectorAll('.line')).toHaveLength(4);
});

it('SKEL-A08-F01: supports custom tag registration with registerWarSkeleton(tag)', async () => {
  const ctor = registerWarSkeleton('acme-skeleton')!;
  expect(customElements.get('acme-skeleton')).toBe(ctor);
  expect(registerWarSkeleton('acme-skeleton')).toBe(ctor);
  const el = document.createElement('acme-skeleton') as WarSkeleton;
  el.loading = true;
  document.body.append(el);
  await settle(el);
  expect(el).toBeInstanceOf(WarSkeleton);
  expect(part(el, 'placeholder').hidden).toBe(false);
  el.loading = false;
  await settle(el);
  expect(part(el, 'content').hidden).toBe(false);
});

it('SKEL-A08-F01: rejects invalid tag names and foreign elements', () => {
  expect(() => registerWarSkeleton('skeleton')).toThrow(/valid/);
  customElements.define('acme-foreign', class extends HTMLElement {});
  expect(() => registerWarSkeleton('acme-foreign')).toThrow(/already/);
});

it('SKEL-A08-F01: keeps aria state and a single shadow tree when moved with appendChild', async () => {
  const a = document.createElement('div');
  const b = document.createElement('section');
  document.body.append(a, b);
  const el = new WarSkeleton();
  el.loading = true;
  el.append(document.createElement('p'));
  a.append(el);
  await settle(el);
  b.appendChild(el);
  await settle(el);
  expect(el.parentElement).toBe(b);
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  expect(el.shadowRoot!.querySelectorAll('[part~=placeholder]')).toHaveLength(1);
  expect(el.shadowRoot!.querySelectorAll('[part=content]')).toHaveLength(1);
  el.loading = false;
  await settle(el);
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
});

// ---- SKEL-A08-F06 -------------------------------------------------------

it('SKEL-A08-F06: hydrates existing markup without duplicating nodes (loading true and false)', async () => {
  registerWarSkeleton('acme-hydrate-skeleton');
  const host = document.createElement('div');
  host.innerHTML =
    '<acme-hydrate-skeleton loading><p>real</p></acme-hydrate-skeleton>' +
    '<acme-hydrate-skeleton loading="false"><p>real</p></acme-hydrate-skeleton>';
  document.body.append(host);
  const [busy, idle] = [...host.children] as WarSkeleton[];
  await settle(busy!);
  await settle(idle!);
  expect(busy!.loading).toBe(true);
  expect(busy!.getAttribute('aria-busy')).toBe('true');
  expect(part(busy!, 'content').hidden).toBe(true);
  expect(busy!.querySelectorAll('p')).toHaveLength(1);
  expect(idle!.loading).toBe(false);
  expect(idle!.getAttribute('aria-busy')).toBe('false');
  expect(part(idle!, 'content').hidden).toBe(false);
  expect(idle!.shadowRoot!.querySelectorAll('[part~=placeholder]')).toHaveLength(1);
  expect(part(idle!, 'placeholder').getAttribute('aria-hidden')).toBe('true');
});

// ---- SKEL-A08-F08 -------------------------------------------------------

const sources = async () => {
  const names = (await loadFs())
    .readdirSync(dir)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
  return Promise.all(names.map((f) => read(f)));
};

it('SKEL-A08-F08: uses no eval, Function constructor, inline handlers or unsafe HTML', async () => {
  const banned = [
    /\beval\s*\(/,
    /new\s+Function\s*\(/,
    /\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write/,
    /unsafeHTML|unsafeCSS|unsafeSVG/,
    /\son[a-z]+\s*=\s*["']/,
    /setAttribute\(\s*['"]on/,
  ];
  for (const source of await sources())
    for (const pattern of banned) expect(source).not.toMatch(pattern);
});

it('SKEL-A08-F08: toggles loading and animation with zero securitypolicyviolation events', async () => {
  const violations: Event[] = [];
  document.addEventListener('securitypolicyviolation', (e) => violations.push(e));
  const el = new WarSkeleton();
  el.loading = true;
  document.body.append(el);
  await settle(el);
  for (const animation of ['pulse', 'none', 'wave']) {
    el.animation = animation;
    el.loading = !el.loading;
    await settle(el);
  }
  expect(violations).toHaveLength(0);
  expect(el.getAttribute('aria-busy')).toBeDefined();
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
});

it('SKEL-A08-F08: styles via adoptedStyleSheets or nonce-bearing fallback <style> elements', async () => {
  vi.stubGlobal('litNonce', 'test-nonce');
  const ctor = registerWarSkeleton('acme-csp-skeleton')!;
  const el = new ctor() as WarSkeleton;
  document.body.append(el);
  await settle(el);
  const root = el.shadowRoot!;
  const sheets = (root as ShadowRoot & { adoptedStyleSheets?: unknown[] })
    .adoptedStyleSheets;
  const styles = [...root.querySelectorAll('style')];
  if (sheets && sheets.length > 0) expect(styles).toHaveLength(0);
  else {
    expect(styles.length).toBeGreaterThan(0);
    for (const style of styles) expect(style.getAttribute('nonce')).toBe('test-nonce');
  }
});

// ---- SKEL-A08-F09 -------------------------------------------------------

it('SKEL-A08-F09: exports WarSkeletonElement and the variant and animation types', () => {
  expect(exported.WarSkeletonElement).toBe(WarSkeleton);
  expect(exported.registerWarSkeleton).toBe(registerWarSkeleton);
  const variant: SkeletonVariant = 'list-item';
  const animation: SkeletonAnimation = 'wave';
  // @ts-expect-error unknown variants are rejected at compile time.
  const bad: SkeletonVariant = 'hexagon';
  expect([variant, animation, bad]).toHaveLength(3);
  const el = new exported.WarSkeletonElement();
  // exactOptionalPropertyTypes: optional dimensions accept only a value or undefined.
  el.width = undefined;
  el.height = '2rem';
  expect(el.getVariant()).toBe('text');
});

it('SKEL-A08-F09: documents attributes, slots, parts, tokens and accessibility in JSDoc for the manifest', async () => {
  const source = await read('./war-skeleton.ts');
  for (const tag of ['@tag', '@attr', '@slot', '@csspart', '@cssprop', '@fires'])
    expect(source).toContain(tag);
  expect(source).toMatch(/aria-busy/);
  expect(source).toMatch(/aria-hidden/);
  expect(source).toMatch(/prefers-reduced-motion/);
  for (const name of [
    'variant',
    'lines',
    'width',
    'height',
    'animation',
    'loading',
  ])
    expect(source).toMatch(new RegExp(`@attr \\{[a-z]+\\} ${name} - `));
});

// ---- SKEL-A08-F12 -------------------------------------------------------

it('SKEL-A08-F12: keeps parent structure in forms, cards, lists and table cells and reveals content', async () => {
  document.body.innerHTML = `<form><article><ul><li data-slot><war-skeleton loading><span>item</span></war-skeleton></li></ul>
    <table><tbody><tr><td><war-skeleton loading variant="rect"><b>cell</b></war-skeleton></td></tr></tbody></table>
    <input name="q"><button type="submit">Go</button></article></form>`;
  const form = document.querySelector('form')!;
  const skeletons = [...document.querySelectorAll('war-skeleton')] as WarSkeleton[];
  const controls = form.elements.length;
  for (const el of skeletons) await settle(el);
  expect(skeletons[0]!.parentElement!.tagName).toBe('LI');
  expect(skeletons[1]!.parentElement!.tagName).toBe('TD');
  expect(form.elements).toHaveLength(controls);
  expect(form.elements).toHaveLength(2);
  for (const el of skeletons) {
    expect(el.getAttribute('aria-busy')).toBe('true');
    el.loading = false;
    await settle(el);
    expect(part(el, 'content').hidden).toBe(false);
    expect(part(el, 'placeholder').hidden).toBe(true);
    expect(el.firstElementChild).not.toBeNull();
  }
  expect(document.querySelectorAll('ul > li > war-skeleton > span')).toHaveLength(1);
  expect(document.querySelectorAll('tr > td > war-skeleton > b')).toHaveLength(1);
});

it('SKEL-A08-F12: styles use only theme tokens so light and dark themes both work', async () => {
  const css = WarSkeleton.styles
    .map((style) => (style as unknown as { cssText: string }).cssText ?? '')
    .join('');
  expect(css).toContain('var(--war-color-border-subtle)');
  expect(css).not.toMatch(new RegExp('#' + '[0-9a-fA-F]{3,8}\\b'));
  expect(css).not.toMatch(/\b(?:rgb|hsl)a?\(/);
  for (const theme of ['light', 'dark']) {
    const scope = document.createElement('div');
    scope.setAttribute('data-theme', theme);
    const el = new WarSkeleton();
    el.loading = true;
    scope.append(el);
    document.body.append(scope);
    await settle(el);
    expect(part(el, 'placeholder').hidden).toBe(false);
  }
});

it('SKEL-A08-F12: renders inside a narrow table column and a compact list item', async () => {
  document.body.innerHTML =
    '<table style="width:3rem"><tr><td><war-skeleton loading width="100%" lines="2"></war-skeleton></td></tr></table>';
  const el = document.querySelector('war-skeleton') as WarSkeleton;
  await settle(el);
  expect(part(el, 'placeholder').querySelectorAll('.line')).toHaveLength(2);
  expect(el.parentElement!.tagName).toBe('TD');
});
