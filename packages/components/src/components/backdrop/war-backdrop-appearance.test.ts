import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarBackdrop } from './war-backdrop.js';
import { add, part, prop, record } from './backdrop-test-utils.js';
import { parseBackground, parseColor, parseEasing } from './backdrop-values.js';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const css = (): string => WarBackdrop.styles.map(String).join('');

test('BACKD-A01-F02 uses a 0.5 opacity by default and applies the opacity attribute', async () => {
  const el = await add();
  expect(prop(el, '--_opacity')).toBe('0.5');
  el.setAttribute('opacity', '0.8');
  await el.updateComplete;
  expect(prop(el, '--_opacity')).toBe('0.8');
  expect(el.opacity).toBe(0.8);
});

test('BACKD-A01-F02 handles zero, full, out-of-range and invalid opacity', async () => {
  const el = await add({ opacity: '0' });
  expect(prop(el, '--_opacity')).toBe('0');
  el.opacity = 1;
  await el.updateComplete;
  expect(prop(el, '--_opacity')).toBe('1');
  el.opacity = 7;
  await el.updateComplete;
  expect(prop(el, '--_opacity')).toBe('1');
  el.opacity = -3;
  await el.updateComplete;
  expect(prop(el, '--_opacity')).toBe('0');
  el.setAttribute('opacity', 'abc');
  await el.updateComplete;
  expect(prop(el, '--_opacity')).toBe('0.5');
  el.opacity = Number.NaN;
  await el.updateComplete;
  expect(prop(el, '--_opacity')).toBe('0.5');
});

test('BACKD-A01-F02 accepts safe colours and ignores values that could escape the declaration', async () => {
  const el = await add({ color: 'oklch(0.2 0.02 260)' });
  expect(prop(el, '--_color')).toBe('oklch(0.2 0.02 260)');
  el.color = 'var(--brand-scrim)';
  await el.updateComplete;
  expect(prop(el, '--_color')).toBe('var(--brand-scrim)');
  el.color = 'oklch(0.2 0.01 250)';
  await el.updateComplete;
  expect(prop(el, '--_color')).toBe('oklch(0.2 0.01 250)');
  for (const bad of [
    'red; background: url(//evil)',
    'url(javascript:1)',
    'oklch(0 0 0) } body { display:none',
    '',
  ]) {
    el.color = bad;
    await el.updateComplete;
    expect(prop(el, '--_color')).toBe('');
  }
  expect(parseColor(42)).toBeUndefined();
  expect(parseColor('x'.repeat(300))).toBeUndefined();
});

test('BACKD-A01-F02 follows the theme token by default so dark mode needs no change', () => {
  expect(css()).toContain('--war-backdrop-color');
  expect(css()).toContain('--war-color-scrim');
});

test('BACKD-A01-F03 sets a blur strength, clamps it and falls back safely when it is invalid', async () => {
  const el = await add({ blur: '8' });
  expect(prop(el, '--_blur')).toBe('8px');
  expect(part(el, 'dim').classList.contains('blurred')).toBe(true);
  el.blurRadius = 500;
  await el.updateComplete;
  expect(prop(el, '--_blur')).toBe('40px');
  for (const bad of [-4, Number.NaN, 0]) {
    el.blurRadius = bad;
    await el.updateComplete;
    expect(prop(el, '--_blur')).toBe('');
    expect(part(el, 'dim').classList.contains('blurred')).toBe(false);
  }
});

test('BACKD-A01-F03 keeps text readable without support, with reduced transparency and in forced colours', () => {
  const styles = css();
  expect(styles).toContain('@supports not');
  expect(styles).toContain('--war-backdrop-blur-fallback-opacity');
  expect(styles).toContain('prefers-reduced-transparency');
  expect(styles).toContain('forced-colors');
  expect(styles).toContain('-webkit-backdrop-filter');
});

test('BACKD-A01-F04 applies gradients and rejects scripts and unknown schemes', async () => {
  const gradient =
    'linear-gradient(135deg, oklch(0.3 0.1 260), oklch(0.2 0.1 320))';
  const el = await add({ background: gradient });
  expect(prop(el, '--_image')).toBe(gradient);
  for (const bad of [
    'javascript:alert(1)',
    'url(javascript:alert(1))',
    'linear-gradient(red, blue); } x {',
    'data:image/svg+xml;base64,AAAA',
    '//evil.example/x.png',
    'ftp://example.com/x.png',
    '',
  ]) {
    el.background = bad;
    await el.updateComplete;
    expect(prop(el, '--_image')).toBe('');
    expect(parseBackground(bad)).toBeUndefined();
  }
});

test('BACKD-A01-F04 loads images lazily on the first show, once', async () => {
  const el = await add({ background: 'https://example.com/hero.jpg' });
  const loader = vi.fn(() => Promise.resolve(true));
  el.imageLoader = loader;
  el.background = '/img/other.png';
  el.background = 'https://example.com/hero.jpg';
  await el.updateComplete;
  expect(loader).not.toHaveBeenCalled();
  expect(prop(el, '--_image')).toBe('');
  void el.show();
  await el.updateComplete;
  await Promise.resolve();
  await el.updateComplete;
  expect(loader).toHaveBeenCalledTimes(1);
  expect(loader).toHaveBeenCalledWith('https://example.com/hero.jpg');
  expect(prop(el, '--_image')).toBe('url("https://example.com/hero.jpg")');
  vi.advanceTimersByTime(200);
  void el.hide();
  vi.advanceTimersByTime(200);
  void el.show();
  await el.updateComplete;
  expect(loader).toHaveBeenCalledTimes(1);
});

test('BACKD-A01-F04 keeps the dim colour and reports a missing image', async () => {
  const el = await add({
    background: '/missing.png',
    color: 'oklch(0.3 0.02 250)',
  });
  el.imageLoader = () => Promise.resolve(false);
  const errors: unknown[] = [];
  el.addEventListener('war-background-error', (event) =>
    errors.push((event as CustomEvent).detail),
  );
  void el.show();
  await el.updateComplete;
  await Promise.resolve();
  await el.updateComplete;
  expect(errors).toEqual([{ background: '/missing.png' }]);
  expect(prop(el, '--_image')).toBe('');
  expect(prop(el, '--_color')).toBe('oklch(0.3 0.02 250)');
  el.imageLoader = () => Promise.reject(new Error('boom'));
  el.background = '/other.png';
  await el.updateComplete;
  await Promise.resolve();
  await Promise.resolve();
  expect(errors).toEqual([
    { background: '/missing.png' },
    { background: '/other.png' },
  ]);
});

test('BACKD-A01-F04 does not print the backdrop', () => {
  expect(css()).toMatch(
    /@media print\s*\{\s*\[part='base'\]\s*\{\s*display: none/,
  );
});

test('BACKD-A01-F05 covers the page by default and a container when asked', async () => {
  document.body.innerHTML = '<div id="card" style="position: static"></div>';
  const card = document.getElementById('card')!;
  const el = await add({ container: '#card' }, card);
  expect(el.scope).toBe('container');
  expect(el.getAttribute('data-scope')).toBe('container');
  expect(part(el, 'base').classList.contains('absolute')).toBe(true);
  const page = await add();
  expect(page.scope).toBe('page');
  expect(part(page, 'base').classList.contains('absolute')).toBe(false);
});

test('BACKD-A01-F05 positions a static container while covered and restores it exactly', async () => {
  document.body.innerHTML =
    '<div id="card" style="position: static"></div><div id="plain"></div>';
  const card = document.getElementById('card')!;
  const el = await add({ container: '#card' }, card);
  void el.show();
  await el.updateComplete;
  expect(card.style.position).toBe('relative');
  vi.advanceTimersByTime(200);
  void el.hide();
  vi.advanceTimersByTime(200);
  await el.updateComplete;
  expect(card.style.position).toBe('static');
  const plain = document.getElementById('plain')!;
  const second = await add({ container: '#plain' }, plain);
  void second.show();
  await second.updateComplete;
  expect(plain.style.position).toBe('relative');
  second.remove();
  expect(plain.hasAttribute('style') ? plain.style.position : '').toBe('');
});

test('BACKD-A01-F05 switches scope at runtime and accepts an element', async () => {
  document.body.innerHTML = '<section id="a"></section>';
  const section = document.getElementById('a')!;
  const el = await add({}, section);
  expect(el.scope).toBe('page');
  el.container = section;
  await el.updateComplete;
  expect(el.scope).toBe('container');
  el.container = undefined;
  await el.updateComplete;
  expect(el.scope).toBe('page');
  el.setAttribute('fixed', 'false');
  await el.updateComplete;
  expect(el.fixed).toBe(false);
  expect(part(el, 'base').classList.contains('absolute')).toBe(true);
  el.setAttribute('fixed', '');
  await el.updateComplete;
  expect(el.fixed).toBe(true);
});

test('BACKD-A01-F05 ignores invalid selectors and containers that do not hold the backdrop', async () => {
  document.body.innerHTML = '<div id="other"></div>';
  const el = await add({ container: '#other' });
  expect(el.scope).toBe('page');
  el.container = '###';
  await el.updateComplete;
  expect(el.scope).toBe('page');
  el.container = '#missing';
  await el.updateComplete;
  expect(el.scope).toBe('page');
  expect(document.getElementById('other')!.style.position).toBe('');
});

test('BACKD-A01-F06 sits on the named overlay layer by default and supports every layer', async () => {
  const el = await add();
  expect(prop(el, 'z-index')).toBe('calc(var(--war-z-overlay, 1200) + 0)');
  el.layer = 'modal';
  await el.updateComplete;
  expect(prop(el, 'z-index')).toBe('calc(var(--war-z-modal, 1300) + 0)');
  el.layer = 'tooltip';
  await el.updateComplete;
  expect(prop(el, 'z-index')).toBe('calc(var(--war-z-tooltip, 1600) + 0)');
  el.layer = 'unknown';
  await el.updateComplete;
  expect(prop(el, 'z-index')).toBe('calc(var(--war-z-overlay, 1200) + 0)');
});

test('BACKD-A01-F06 an explicit z-index wins over the layer and invalid values are ignored', async () => {
  const el = await add({ 'z-index': '77', layer: 'toast' });
  expect(prop(el, 'z-index')).toBe('calc(77 + 0)');
  el.zIndex = -5;
  await el.updateComplete;
  expect(prop(el, 'z-index')).toBe('calc(-5 + 0)');
  el.zIndex = 12.9;
  await el.updateComplete;
  expect(prop(el, 'z-index')).toBe('calc(12 + 0)');
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY]) {
    el.zIndex = bad;
    await el.updateComplete;
    expect(prop(el, 'z-index')).toBe('calc(var(--war-z-toast, 1500) + 0)');
  }
});

test('BACKD-A01-F06 creates no stacking context on the host and works inside a shadow root', async () => {
  expect(css()).toMatch(/:host\s*\{\s*display: contents/);
  const hostElement = document.createElement('div');
  document.body.append(hostElement);
  const root = hostElement.attachShadow({ mode: 'open' });
  const el = await add({ layer: 'popover' }, root);
  void el.show();
  await el.updateComplete;
  expect(prop(el, 'z-index')).toBe('calc(var(--war-z-popover, 1400) + 0)');
  expect(el.scope).toBe('page');
  const nested = document.createElement('div');
  nested.style.transform = 'translateX(0)';
  document.body.append(nested);
  const inner = await add({ fixed: 'false' }, nested);
  expect(part(inner, 'base').classList.contains('absolute')).toBe(true);
});

test('BACKD-A01-F12 fires show, shown, hide and hidden in order with the cause', async () => {
  const el = await add();
  const log = record(el);
  void el.show();
  expect(log).toEqual(['show:method']);
  vi.advanceTimersByTime(200);
  expect(log).toEqual(['show:method', 'shown:method']);
  el.open = false;
  await el.updateComplete;
  expect(log.slice(2)).toEqual(['hide:property']);
  vi.advanceTimersByTime(200);
  expect(log.slice(2)).toEqual(['hide:property', 'hidden:property']);
  void el.show();
  vi.advanceTimersByTime(200);
  void el.hide('escape');
  expect(log.at(-1)).toBe('hide:escape');
});

test('BACKD-A01-F12 lets a handler cancel hiding and the open state is restored', async () => {
  const el = await add({ open: '' });
  vi.advanceTimersByTime(200);
  const log = record(el);
  el.addEventListener('war-hide', (event) => event.preventDefault(), {
    once: true,
  });
  const canceled = el.hide('outside-click');
  await expect(canceled).resolves.toBe(false);
  expect(el.open).toBe(true);
  expect(el.state).toBe('open');
  expect(log).toEqual(['hide:outside-click']);
  el.addEventListener('war-hide', (event) => event.preventDefault(), {
    once: true,
  });
  el.open = false;
  await el.updateComplete;
  expect(el.open).toBe(true);
  await el.updateComplete;
  expect(el.hasAttribute('open')).toBe(true);
  void el.hide();
  vi.advanceTimersByTime(200);
  expect(el.state).toBe('hidden');
});

test('BACKD-A01-F12 lets a handler cancel showing and events bubble out of shadow roots', async () => {
  const el = await add();
  const seen: string[] = [];
  const cancel = (event: Event) => {
    seen.push(event.type);
    event.preventDefault();
  };
  document.body.addEventListener('war-show', cancel);
  const shown = el.show();
  await expect(shown).resolves.toBe(false);
  expect(seen).toEqual(['war-show']);
  document.body.removeEventListener('war-show', cancel);
  expect(el.open).toBe(false);
  expect(el.state).toBe('hidden');
  await el.updateComplete;
  expect(el.hasAttribute('open')).toBe(false);
});

test('BACKD-A01-F12 does not repeat events for repeated or rapid requests', async () => {
  const el = await add();
  const log = record(el);
  void el.show();
  void el.show();
  el.open = true;
  await el.updateComplete;
  vi.advanceTimersByTime(200);
  void el.show();
  expect(log).toEqual(['show:method', 'shown:method']);
  void el.hide();
  void el.hide();
  vi.advanceTimersByTime(200);
  expect(log.slice(2)).toEqual(['hide:method', 'hidden:method']);
});

test('values parse easing safely', () => {
  expect(parseEasing('EASE-IN')).toBe('ease-in');
  expect(parseEasing('cubic-bezier(0.2, 0, 0.4, 1)')).toBe(
    'cubic-bezier(0.2, 0, 0.4, 1)',
  );
  expect(parseEasing('cubic-bezier(2, 0, 0.4, 1)')).toBe('ease-out');
  expect(parseEasing('ease; x')).toBe('ease-out');
  expect(parseEasing(3)).toBe('ease-out');
});
