import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import {
  WAR_MIRRORED_ICONS,
  WarIconButton,
  clearWarIconCache,
  parseIconColor,
  parseIconSize,
  registerWarIconSet,
  registerWarIcons,
  unregisterWarIconSet,
} from './war-icon-button.js';

async function add(
  attrs: Record<string, string> = {},
  label = 'Like',
): Promise<WarIconButton> {
  const el = new WarIconButton();
  if (label) el.setAttribute('label', label);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const base = (el: WarIconButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const icon = (el: WarIconButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=icon]')!;
const tick = async (el: WarIconButton): Promise<void> => {
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
};

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  WarIconButton.development = false;
  unregisterWarIconSet('remote');
  unregisterWarIconSet('glyphs');
  unregisterWarIconSet('sprite');
  clearWarIconCache();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// ---- Foundation / accessibility
test('ICON-A01-F01 renders a native button named by label', async () => {
  const el = await add({ icon: 'heart' });
  expect(base(el).localName).toBe('button');
  expect(base(el).getAttribute('aria-label')).toBe('Like');
  expect(base(el).getAttribute('type')).toBe('button');
  expect(el.shadowRoot!.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
    'true',
  );
});

test('ICON-A01-F01 warns in development when label is missing', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarIconButton.development = true;
  await add({ icon: 'heart' }, '');
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('[war-icon-button] requires a label'),
  );
});

test('ICON-A01-F01 stays silent about the label outside development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await add({ icon: 'heart' }, '');
  expect(warn).not.toHaveBeenCalled();
});

test('ICON-A01-F01 activates with the keyboard-equivalent native click and emits a cancelable event', async () => {
  const el = await add({ icon: 'heart' });
  const seen: unknown[] = [];
  el.addEventListener('war-icon-button-click', (e) => {
    seen.push((e as CustomEvent).detail);
    e.preventDefault();
  });
  const native = vi.fn();
  base(el).addEventListener('click', (e) => {
    native(e.defaultPrevented);
  });
  el.click();
  expect(seen).toEqual([{ type: 'button' }]);
  expect(native).toHaveBeenCalledWith(true);
});

test('ICON-A01-F01 disabled blocks activation and removes it from the tab order', async () => {
  const el = await add({ icon: 'heart', disabled: '' });
  const click = vi.fn();
  el.addEventListener('war-icon-button-click', click);
  el.click();
  expect((base(el) as HTMLButtonElement).disabled).toBe(true);
  expect(click).not.toHaveBeenCalled();
});

test('ICON-A01-F01 focus() focuses the native control', async () => {
  const el = await add({ icon: 'heart' });
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(base(el));
});

test('ICON-A01-F08 renders a link for a safe href and blocks javascript: hrefs', async () => {
  const ok = await add({ icon: 'plus', href: '/new' });
  expect(base(ok).localName).toBe('a');
  expect(base(ok).getAttribute('href')).toBe('/new');
  const bad = await add({ icon: 'plus', href: 'javascript:alert(1)' });
  expect(base(bad).getAttribute('href')).toBeNull();
  expect(base(bad).getAttribute('role')).toBe('link');
});

// ---- F01 registry
test('ICON-A01-F01 shows a built-in icon by name', async () => {
  const el = await add({ icon: 'heart' });
  expect(el.iconState).toBe('ready');
  expect(el.shadowRoot!.querySelector('path')?.getAttribute('d')).toContain(
    'M12 20s-7',
  );
  expect(el.getAttribute('icon')).toBe('heart');
});

test('ICON-A01-F01 registerWarIcons adds names and sanitises their markup', async () => {
  registerWarIcons({
    custom: '<svg viewBox="0 0 2 2"><circle r="1" onclick="x()"/></svg>',
  });
  const el = await add({ icon: 'custom' });
  expect(el.iconState).toBe('ready');
  expect(el.shadowRoot!.querySelector('circle')?.hasAttribute('onclick')).toBe(
    false,
  );
});

test('ICON-A01-F01 unknown names show the fallback and emit one error', async () => {
  const errors: unknown[] = [];
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('icon', 'nope');
  el.addEventListener('war-icon-button-error', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  document.body.append(el);
  await el.updateComplete;
  expect(el.iconState).toBe('fallback');
  expect(
    el.shadowRoot!.querySelector('rect')?.getAttribute('stroke-dasharray'),
  ).toBe('3 3');
  expect(errors).toEqual([{ reason: 'not-found', icon: 'nope' }]);
});

test('ICON-A01-F01 a missing set or invalid name falls back safely', async () => {
  const a = await add({ icon: 'heart', 'icon-set': 'absent' });
  expect(a.iconState).toBe('fallback');
  const b = await add({ icon: 'bad name!' });
  expect(b.iconState).toBe('fallback');
  const c = await add({ icon: 'javascript:alert(1)' });
  expect(c.iconState).toBe('fallback');
  expect(c.shadowRoot!.querySelector('img')).toBeNull();
});

test('ICON-A01-F01 async sets show a placeholder, then the icon, and cache the result', async () => {
  const resolve = vi.fn(() =>
    Promise.resolve('<svg viewBox="0 0 2 2"><path d="M0 0h1"/></svg>'),
  );
  registerWarIconSet('remote', { resolve });
  const el = await add({ icon: 'cloud', 'icon-set': 'remote' });
  expect(el.iconState).toBe('loading');
  expect(icon(el).getAttribute('data-state')).toBe('loading');
  await tick(el);
  expect(el.iconState).toBe('ready');
  await add({ icon: 'cloud', 'icon-set': 'remote' }).then(tick);
  expect(resolve).toHaveBeenCalledTimes(1);
});

test('ICON-A01-F01 set:name prefix overrides icon-set', async () => {
  registerWarIconSet('remote', {
    resolve: () => '<svg><path d="M1 1"/></svg>',
  });
  const el = await add({ icon: 'remote:x' });
  await tick(el);
  expect(el.shadowRoot!.querySelector('path')?.getAttribute('d')).toBe('M1 1');
});

// ---- F02 markup/slot
test('ICON-A01-F02 sanitises SVG markup given in icon and never runs script', async () => {
  const el = await add({
    icon: '<svg viewBox="0 0 2 2" onload="globalThis.__x=1"><path d="M0 0h1" onclick="x()"/><script>globalThis.__x=2</script></svg>',
  });
  const svg = el.shadowRoot!.querySelector('svg')!;
  expect(svg.hasAttribute('onload')).toBe(false);
  expect(el.shadowRoot!.querySelector('script')).toBeNull();
  expect(el.shadowRoot!.querySelector('path')?.hasAttribute('onclick')).toBe(
    false,
  );
  expect((globalThis as Record<string, unknown>).__x).toBeUndefined();
});

test('ICON-A01-F02 invalid markup shows the fallback with an invalid error', async () => {
  const errors: unknown[] = [];
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('icon', '<div>not svg</div>');
  el.addEventListener('war-icon-button-error', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  document.body.append(el);
  await el.updateComplete;
  expect(el.iconState).toBe('fallback');
  expect(errors).toEqual([{ reason: 'invalid', icon: '<div>not svg</div>' }]);
});

test('ICON-A01-F02 slotted custom markup takes precedence over icon', async () => {
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('icon', 'heart');
  el.innerHTML = '<svg viewBox="0 0 2 2"><circle r="1"/></svg>';
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=icon] svg')).toBeNull();
  expect(
    el.shadowRoot!.querySelector<HTMLSlotElement>('slot')!.assignedElements(),
  ).toHaveLength(1);
});

test('ICON-A01-F02 whitespace-only slot content does not hide the icon', async () => {
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('icon', 'heart');
  el.append(document.createTextNode('\n  '));
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=icon] svg')).not.toBeNull();
});

// ---- F03 sets
test('ICON-A01-F03 font sets render a glyph class and report missing glyphs', async () => {
  registerWarIconSet('glyphs', {
    type: 'font',
    className: (n) => (n === 'home' ? 'fa fa-home' : undefined),
  });
  const ok = await add({ icon: 'home', 'icon-set': 'glyphs' });
  const glyph = ok.shadowRoot!.querySelector('.glyph')!;
  expect(glyph.className).toBe('glyph fa fa-home');
  expect(glyph.getAttribute('aria-hidden')).toBe('true');
  const missing = await add({ icon: 'gone', 'icon-set': 'glyphs' });
  expect(missing.iconState).toBe('fallback');
});

test('ICON-A01-F03 font class names with unsafe characters are rejected', async () => {
  registerWarIconSet('glyphs', {
    type: 'font',
    className: () => 'x" onclick="y',
  });
  const el = await add({ icon: 'a', 'icon-set': 'glyphs' });
  expect(el.iconState).toBe('fallback');
});

test('ICON-A01-F03 sprites on another origin are refused', async () => {
  for (const href of [
    'http://evil.test/sprite.svg',
    'https://evil.test/sprite.svg',
    '//evil.test/sprite.svg',
  ]) {
    registerWarIconSet('sprite', { type: 'sprite', href });
    expect((await add({ icon: 'a', 'icon-set': 'sprite' })).iconState).toBe(
      'fallback',
    );
  }
  registerWarIconSet('sprite', {
    type: 'sprite',
    href: `${location.origin}/sprite.svg`,
  });
  expect((await add({ icon: 'a', 'icon-set': 'sprite' })).iconState).toBe(
    'ready',
  );
});

test('ICON-A01-F03 font stylesheets are cached per set and replaced when the set changes', async () => {
  const sheets: string[] = [];
  const Original = globalThis.CSSStyleSheet;
  vi.stubGlobal(
    'CSSStyleSheet',
    class extends Original {
      constructor() {
        super();
        sheets.push('new');
      }
    },
  );
  const set = { type: 'font' as const, className: () => 'g', css: '.g{x:y}' };
  registerWarIconSet('glyphs', set);
  await add({ icon: 'a', 'icon-set': 'glyphs' });
  await add({ icon: 'b', 'icon-set': 'glyphs' });
  expect(sheets).toHaveLength(1);
  registerWarIconSet('glyphs', { ...set });
  await add({ icon: 'a', 'icon-set': 'glyphs' });
  expect(sheets).toHaveLength(2);
});

test('ICON-A01-F01 icon specs with more than one colon are invalid', async () => {
  const el = await add({ icon: 'a:b:c' });
  expect(el.iconState).toBe('fallback');
});

test('ICON-A01-F02 rendered SVG is clipped to the icon box', () => {
  const sheets = (WarIconButton.styles as CSSResult[]).flat<CSSResult[], 5>(5);
  const css = sheets.map((sheet) => sheet.cssText).join('');
  expect(css).toMatch(/\[part='icon'\]\s*\{[^}]*contain:\s*paint/);
  expect(css).toMatch(/\[part='icon'\] svg\s*\{[^}]*overflow:\s*hidden/);
  expect(css).not.toMatch(/\[part='icon'\] svg[^{]*\{[^}]*overflow:\s*visible/);
});

test('ICON-A01-F03 sprite sets reference a symbol and report missing ones', async () => {
  registerWarIconSet('sprite', {
    type: 'sprite',
    href: '/sprite.svg',
    has: (n) => n === 'inbox',
  });
  const el = await add({ icon: 'inbox', 'icon-set': 'sprite' });
  expect(el.shadowRoot!.querySelector('use')?.getAttribute('href')).toBe(
    '/sprite.svg#inbox',
  );
  const missing = await add({ icon: 'zip', 'icon-set': 'sprite' });
  expect(missing.iconState).toBe('fallback');
});

test('ICON-A01-F03 inline sprites (no file URL) are refused because shadow roots cannot reach them', async () => {
  registerWarIconSet('sprite', { type: 'sprite', href: '#inline' });
  expect((await add({ icon: 'a', 'icon-set': 'sprite' })).iconState).toBe(
    'fallback',
  );
});

test('ICON-A01-F03 font sets can supply the CSS that draws their glyphs', async () => {
  registerWarIconSet('glyphs', {
    type: 'font',
    className: () => 'g',
    css: '.g::before{content:"x"}',
  });
  const el = await add({ icon: 'a', 'icon-set': 'glyphs' });
  expect(el.iconState).toBe('ready');
  expect(el.shadowRoot!.querySelector('.glyph.g')).not.toBeNull();
});

test('ICON-A01-F03 sprites with javascript: or data: hrefs are refused', async () => {
  registerWarIconSet('sprite', { type: 'sprite', href: 'javascript:alert(1)' });
  expect((await add({ icon: 'a', 'icon-set': 'sprite' })).iconState).toBe(
    'fallback',
  );
  registerWarIconSet('sprite', {
    type: 'sprite',
    href: 'data:image/svg+xml,<svg/>',
  });
  expect((await add({ icon: 'a', 'icon-set': 'sprite' })).iconState).toBe(
    'fallback',
  );
});

// ---- URLs
test('ICON-A01-F01 URL icons render in an img and reject javascript: and data:text/html', async () => {
  const ok = await add({ icon: 'https://cdn.test/a.svg' });
  const img = ok.shadowRoot!.querySelector('img')!;
  expect(img.getAttribute('src')).toBe('https://cdn.test/a.svg');
  expect(img.getAttribute('alt')).toBe('');
  for (const bad of [
    'javascript:alert(1)//',
    'data:text/html,<script>1</script>',
    ' java\tscript:1/x',
  ]) {
    const el = await add({ icon: bad });
    expect(el.shadowRoot!.querySelector('img')).toBeNull();
    expect(el.iconState).toBe('fallback');
  }
});

// ---- F04 sizing
test('ICON-A01-F04 reflects and normalises size, falling back to md', async () => {
  const el = await add({ icon: 'heart', size: 'xl' });
  expect(el.size).toBe('xl');
  el.setAttribute('size', 'huge');
  await el.updateComplete;
  expect(el.size).toBe('md');
  expect(el.getAttribute('size')).toBe('md');
});

test('ICON-A01-F04 parseIconSize accepts numbers, px, rem and clamps tiny and huge values', () => {
  expect(parseIconSize('32')).toBe('32px');
  expect(parseIconSize('18px')).toBe('18px');
  expect(parseIconSize('1.5rem')).toBe('1.5rem');
  expect(parseIconSize('1')).toBe('8px');
  expect(parseIconSize('9999')).toBe('128px');
  expect(parseIconSize('0.1rem')).toBe('0.5rem');
  expect(parseIconSize('20rem')).toBe('8rem');
  expect(parseIconSize('calc(1px);x')).toBeUndefined();
  expect(parseIconSize('-4')).toBeUndefined();
  expect(parseIconSize(undefined)).toBeUndefined();
});

test('ICON-A01-F04 icon-size sets the custom property and ignores invalid values', async () => {
  const el = await add({ icon: 'heart', 'icon-size': '40' });
  expect(base(el).style.getPropertyValue('--war-icon-button-icon-size')).toBe(
    '40px',
  );
  el.setAttribute('icon-size', 'url(x)');
  await el.updateComplete;
  expect(base(el).style.getPropertyValue('--war-icon-button-icon-size')).toBe(
    '',
  );
});

test('ICON-A01-F04 tone, appearance and shape follow the shared vocabulary', async () => {
  const el = await add({
    icon: 'heart',
    tone: 'danger',
    appearance: 'soft',
    shape: 'circle',
  });
  expect([el.tone, el.appearance, el.shape]).toEqual([
    'danger',
    'soft',
    'circle',
  ]);
  el.setAttribute('tone', 'pinky');
  el.setAttribute('appearance', 'glass');
  el.setAttribute('shape', 'blob');
  await el.updateComplete;
  expect(el.tone).toBeUndefined();
  expect(el.appearance).toBeUndefined();
  expect(el.shape).toBe('rounded');
});

// ---- F05 colour
test('ICON-A01-F05 inherits currentColor by default and applies a safe colour override', async () => {
  const el = await add({ icon: 'heart' });
  expect(icon(el).style.getPropertyValue('--war-icon-button-icon-color')).toBe(
    '',
  );
  el.setAttribute('color', 'oklch(0.6 0.2 300)');
  await el.updateComplete;
  expect(icon(el).style.getPropertyValue('--war-icon-button-icon-color')).toBe(
    'oklch(0.6 0.2 300)',
  );
  el.setAttribute('color', 'danger');
  await el.updateComplete;
  expect(icon(el).style.getPropertyValue('--war-icon-button-icon-color')).toBe(
    'var(--war-color-danger)',
  );
});

test('ICON-A01-F05 parseIconColor rejects injection and treats currentColor as inherit', () => {
  expect(parseIconColor('oklch(0.5 0.1 200 / 50%)')).toBe(
    'oklch(0.5 0.1 200 / 50%)',
  );
  expect(parseIconColor('var(--brand)')).toBe('var(--brand)');
  expect(parseIconColor('currentColor')).toBeUndefined();
  expect(parseIconColor('red; background: url(x)')).toBeUndefined();
  expect(parseIconColor('url(javascript:1)')).toBeUndefined();
  expect(parseIconColor('')).toBeUndefined();
});

// ---- F06 filled
test('ICON-A01-F06 filled uses the -filled pair', async () => {
  const el = await add({ icon: 'heart', filled: '' });
  expect(
    el.shadowRoot!.querySelector('path')?.closest('svg')?.getAttribute('fill'),
  ).toBe('currentColor');
});

test('ICON-A01-F06 a missing pair falls back to the outlined icon with a warning', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarIconButton.development = true;
  const el = await add({ icon: 'plus', filled: '' });
  expect(el.iconState).toBe('ready');
  expect(el.shadowRoot!.querySelector('svg')?.getAttribute('fill')).toBe(
    'none',
  );
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('no filled pair for "plus"'),
  );
});

test('ICON-A01-F06 toggling filled switches the icon', async () => {
  const el = await add({ icon: 'star' });
  expect(el.shadowRoot!.querySelector('svg')?.getAttribute('fill')).toBe(
    'none',
  );
  el.filled = true;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('svg')?.getAttribute('fill')).toBe(
    'currentColor',
  );
});

// ---- F07 toggle pair
test('ICON-A01-F07 active shows active-icon and toggle sets aria-pressed', async () => {
  const el = await add({ icon: 'heart', 'active-icon': 'star', toggle: '' });
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
  const toggles: unknown[] = [];
  el.addEventListener('war-icon-button-toggle', (e) =>
    toggles.push((e as CustomEvent).detail),
  );
  el.click();
  await el.updateComplete;
  expect(el.active).toBe(true);
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  expect(el.shadowRoot!.querySelector('polygon')).not.toBeNull();
  expect(toggles).toEqual([{ active: true }]);
});

test('ICON-A01-F07 without active-icon, active picks the filled pair', async () => {
  const el = await add({ icon: 'heart', active: '' });
  expect(el.shadowRoot!.querySelector('svg')?.getAttribute('fill')).toBe(
    'currentColor',
  );
});

test('ICON-A01-F07 disabled and canceled clicks do not toggle', async () => {
  const off = await add({ icon: 'heart', toggle: '', disabled: '' });
  off.click();
  expect(off.active).toBe(false);
  const el = await add({ icon: 'heart', toggle: '' });
  el.addEventListener('war-icon-button-click', (e) => e.preventDefault());
  el.click();
  expect(el.active).toBe(false);
});

test('ICON-A01-F07 rapid clicks end in the correct state', async () => {
  const el = await add({ icon: 'heart', toggle: '' });
  for (let i = 0; i < 5; i++) el.click();
  await el.updateComplete;
  expect(el.active).toBe(true);
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
});

// ---- F08 label
test('ICON-A01-F08 hides the text by default and shows it with show-label (name stays label)', async () => {
  const el = await add({ icon: 'heart' }, 'Like post');
  expect(el.shadowRoot!.querySelector('[part=label]')).toBeNull();
  expect(base(el).getAttribute('title')).toBe('Like post');
  el.showLabel = true;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=label]')?.textContent).toBe(
    'Like post',
  );
  expect(base(el).getAttribute('aria-label')).toBe('Like post');
  expect(base(el).hasAttribute('title')).toBe(false);
});

test('ICON-A01-F08 label-position is validated and exposed for layout', async () => {
  const el = await add({
    icon: 'heart',
    'show-label': '',
    'label-position': 'bottom',
  });
  expect(base(el).getAttribute('data-label')).toBe('bottom');
  el.setAttribute('label-position', 'diagonal');
  await el.updateComplete;
  expect(base(el).getAttribute('data-label')).toBe('end');
});

test('ICON-A01-F08 hides the visible label below label-min-width-px but keeps the name', async () => {
  let matches = false;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    get matches() {
      return matches;
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
  const el = await add({
    icon: 'heart',
    'show-label': '',
    'label-min-width-px': '600',
  });
  expect(el.shadowRoot!.querySelector('[part=label]')).toBeNull();
  expect(base(el).getAttribute('aria-label')).toBe('Like');
  matches = true;
  listeners.forEach((fn) => fn());
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[part=label]')?.textContent).toBe(
    'Like',
  );
  el.remove();
  expect(listeners.size).toBe(0);
});

test('ICON-A01-F08 long labels render as text, never as markup', async () => {
  const el = await add(
    { icon: 'heart', 'show-label': '' },
    `<b>${'x'.repeat(300)}</b>`,
  );
  expect(el.shadowRoot!.querySelector('[part=label] b')).toBeNull();
});

// ---- F09 mirror
test('ICON-A01-F09 mirrors directional names in RTL and not in LTR', async () => {
  const ltr = await add({ icon: 'arrow-right' });
  expect(icon(ltr).hasAttribute('data-mirrored')).toBe(false);
  document.documentElement.setAttribute('dir', 'rtl');
  const rtl = await add({ icon: 'arrow-right' });
  expect(icon(rtl).hasAttribute('data-mirrored')).toBe(true);
  const filled = await add({ icon: 'chevron-left', filled: '' });
  expect(icon(filled).hasAttribute('data-mirrored')).toBe(true);
});

test('ICON-A01-F09 exceptions and custom icons are not mirrored unless mirror=always', async () => {
  document.documentElement.setAttribute('dir', 'rtl');
  expect(icon(await add({ icon: 'check' })).hasAttribute('data-mirrored')).toBe(
    false,
  );
  expect(
    icon(await add({ icon: '<svg><path d="M0 0"/></svg>' })).hasAttribute(
      'data-mirrored',
    ),
  ).toBe(false);
  expect(
    icon(await add({ icon: 'check', mirror: 'always' })).hasAttribute(
      'data-mirrored',
    ),
  ).toBe(true);
  expect(
    icon(await add({ icon: 'arrow-left', mirror: 'never' })).hasAttribute(
      'data-mirrored',
    ),
  ).toBe(false);
});

test('ICON-A01-F09 the mirror list is editable data and a closer dir attribute wins', async () => {
  document.documentElement.setAttribute('dir', 'rtl');
  WAR_MIRRORED_ICONS.add('check');
  try {
    expect(
      icon(await add({ icon: 'check' })).hasAttribute('data-mirrored'),
    ).toBe(true);
  } finally {
    WAR_MIRRORED_ICONS.delete('check');
  }
  const wrap = document.createElement('div');
  wrap.dir = 'ltr';
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('icon', 'arrow-left');
  wrap.append(el);
  document.body.append(wrap);
  await el.updateComplete;
  expect(icon(el).hasAttribute('data-mirrored')).toBe(false);
});

// ---- F10 lazy
test('ICON-A01-F10 lazy waits for visibility, shows a placeholder, then loads', async () => {
  let notify: (visible: boolean) => void = () => {};
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        notify = (v) => cb([{ isIntersecting: v }]);
      }
      observe(): void {}
      disconnect(): void {}
    },
  );
  const el = await add({ icon: 'heart', lazy: '' });
  expect(el.iconState).toBe('loading');
  expect(el.shadowRoot!.querySelector('svg')).toBeNull();
  notify(false);
  await el.updateComplete;
  expect(el.iconState).toBe('loading');
  notify(true);
  await el.updateComplete;
  expect(el.iconState).toBe('ready');
});

test('ICON-A01-F10 lazy without IntersectionObserver loads immediately', async () => {
  vi.stubGlobal('IntersectionObserver', undefined);
  const el = await add({ icon: 'heart', lazy: '' });
  await el.updateComplete;
  expect(el.iconState).toBe('ready');
});

test('ICON-A01-F10 failures fall back and report load-failed; clearing the cache retries', async () => {
  let fail = true;
  const resolve = vi.fn(() =>
    fail
      ? Promise.reject(new Error('offline'))
      : Promise.resolve('<svg><path d="M0 0"/></svg>'),
  );
  registerWarIconSet('remote', { resolve });
  const errors: unknown[] = [];
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('icon', 'cloud');
  el.setAttribute('icon-set', 'remote');
  el.addEventListener('war-icon-button-error', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  document.body.append(el);
  await tick(el);
  expect(el.iconState).toBe('fallback');
  expect(errors).toEqual([{ reason: 'load-failed', icon: 'cloud' }]);
  fail = false;
  clearWarIconCache('remote');
  const again = await add({ icon: 'cloud', 'icon-set': 'remote' });
  await tick(again);
  expect(again.iconState).toBe('ready');
});

test('ICON-A01-F10 a slow earlier load never overwrites a newer icon', async () => {
  let release: (v: string) => void = () => {};
  registerWarIconSet('remote', {
    resolve: (n) =>
      n === 'slow'
        ? new Promise<string>((r) => (release = r))
        : '<svg><path d="M9 9"/></svg>',
  });
  const el = await add({ icon: 'slow', 'icon-set': 'remote' });
  el.setAttribute('icon', 'fast');
  await tick(el);
  release('<svg><path d="M1 1"/></svg>');
  await tick(el);
  expect(el.shadowRoot!.querySelector('path')?.getAttribute('d')).toBe('M9 9');
});

// ---- F11 image
test('ICON-A01-F11 shows an image whose text alternative is the label', async () => {
  const el = await add(
    { image: 'https://cdn.test/me.png', shape: 'circle' },
    'Open profile',
  );
  const img = el.shadowRoot!.querySelector('img')!;
  expect(img.getAttribute('src')).toBe('https://cdn.test/me.png');
  expect(img.getAttribute('alt')).toBe('');
  expect(img.getAttribute('referrerpolicy')).toBe('no-referrer');
  expect(base(el).getAttribute('aria-label')).toBe('Open profile');
});

test('ICON-A01-F11 unsafe image URLs render nothing and broken images fall back to the icon', async () => {
  const bad = await add({ image: 'javascript:alert(1)' });
  expect(bad.shadowRoot!.querySelector('img')).toBeNull();
  const errors: unknown[] = [];
  const el = new WarIconButton();
  el.setAttribute('label', 'x');
  el.setAttribute('image', '/missing.png');
  el.setAttribute('icon', 'heart');
  el.addEventListener('war-icon-button-error', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  document.body.append(el);
  await el.updateComplete;
  el.shadowRoot!.querySelector('img')!.dispatchEvent(new Event('error'));
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('img')).toBeNull();
  expect(el.shadowRoot!.querySelector('svg')).not.toBeNull();
  expect(errors).toEqual([{ reason: 'load-failed', icon: '/missing.png' }]);
  el.setAttribute('image', '/other.png');
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('img')?.getAttribute('src')).toBe(
    '/other.png',
  );
});

// ---- F12 animation
test('ICON-A01-F12 plays the preset when active changes and restarts on rapid changes', async () => {
  const el = await add({ icon: 'heart', animation: 'pulse' });
  expect(icon(el).hasAttribute('data-animation')).toBe(false);
  el.active = true;
  await el.updateComplete;
  expect(icon(el).getAttribute('data-animation')).toBe('pulse');
  const first = icon(el);
  el.active = false;
  await el.updateComplete;
  expect(icon(el)).not.toBe(first);
  expect(icon(el).getAttribute('data-animation')).toBe('pulse');
});

test('ICON-A01-F12 is instant under reduced motion and for none or invalid presets', async () => {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('reduce'),
    addEventListener() {},
    removeEventListener() {},
  }));
  const el = await add({ icon: 'heart', animation: 'spin' });
  el.active = true;
  await el.updateComplete;
  expect(icon(el).hasAttribute('data-animation')).toBe(false);
  expect(el.play()).toBe(false);
  vi.unstubAllGlobals();
  el.setAttribute('animation', 'wiggle');
  await el.updateComplete;
  expect(el.animation).toBe('none');
  expect(el.play()).toBe(false);
});

test('ICON-A01-F12 play() replays the preset on demand', async () => {
  const el = await add({ icon: 'heart', animation: 'bounce' });
  expect(el.play()).toBe(true);
  await el.updateComplete;
  expect(icon(el).getAttribute('data-animation')).toBe('bounce');
});

// ---- form
test('ICON-A01-F01 submit type submits the owning form with name and value', async () => {
  const form = document.createElement('form');
  const submit = vi.fn((e: Event) => e.preventDefault());
  form.addEventListener('submit', submit);
  form.requestSubmit = vi.fn(() =>
    form.dispatchEvent(new Event('submit', { cancelable: true })),
  );
  const el = new WarIconButton();
  el.setAttribute('label', 'Send');
  el.setAttribute('type', 'submit');
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  el.click();
  expect(submit).toHaveBeenCalledTimes(1);
});

test('A02 badge, progress, tooltip, background, indicator', async () => {
  const el = await add({
    badge: '3',
    progress: '150',
    tooltip: 'Hint',
    background: 'url(x)',
    indicator: 'bar',
    active: '',
    toggle: '',
  });
  const root = el.shadowRoot!;
  expect(root.querySelector('[part=badge]')?.textContent).toBe('3');
  expect(base(el).getAttribute('aria-label')).toBe('Like, 3');
  expect(root.querySelector('[part=tip]')?.textContent).toBe('Hint');
  expect(root.querySelector('[part=ring]')!.getAttribute('style')).toContain(
    '100',
  );
  expect(base(el).style.background).toBe('');
  expect(root.querySelector('[part=indicator]')).not.toBeNull();
  el.setAttribute('badge', 'dot');
  el.setAttribute('background', 'linear-gradient(red, blue)');
  await el.updateComplete;
  expect(root.querySelector('[part=badge]')?.hasAttribute('data-dot')).toBe(
    true,
  );
  expect(base(el).style.background).toContain('linear-gradient');
});

const flush = async (el: WarIconButton): Promise<void> => {
  await Promise.resolve();
  await el.updateComplete;
};
const click = (el: WarIconButton): void => base(el).click();

test('ICON-A03-F01/F02 submit, link and controlled toggle', async () => {
  const el = await add({ toggle: '' });
  const seen: boolean[] = [];
  el.addEventListener('war-icon-button-toggle', (e) =>
    seen.push((e as CustomEvent<{ active: boolean }>).detail.active),
  );
  click(el);
  expect(el.active).toBe(true);
  el.setAttribute('controlled', '');
  click(el);
  expect(el.active).toBe(true);
  expect(seen).toEqual([true, false]);
});

test('ICON-A03-F03/F04 loading blocks clicks and disabled reason stays focusable', async () => {
  const el = await add({ loading: '' });
  const spy = vi.fn();
  el.addEventListener('war-icon-button-click', spy);
  click(el);
  expect(spy).not.toHaveBeenCalled();
  expect(base(el).getAttribute('aria-busy')).toBe('true');
  expect(el.shadowRoot!.querySelector('[part=state]')).not.toBeNull();
  const off = await add({
    disabled: '',
    'disabled-reason': 'No permission',
    'focusable-disabled': '',
  });
  expect(base(off).hasAttribute('disabled')).toBe(false);
  expect(base(off).title).toBe('No permission');
  expect(base(off).getAttribute('aria-describedby')).toBe('reason');
});

test('ICON-A03-F05/F09 async action: busy, ignores repeats, feedback', async () => {
  let resolve!: () => void;
  const el = await add();
  const run = vi.fn(() => new Promise<void>((r) => (resolve = r)));
  el.action = run;
  click(el);
  await el.updateComplete;
  click(el);
  expect(run).toHaveBeenCalledTimes(1);
  expect(base(el).getAttribute('aria-busy')).toBe('true');
  resolve();
  await flush(el);
  await flush(el);
  expect(base(el).getAttribute('data-state')).toBe('success');
  el.action = () => Promise.reject(new Error('x'));
  const errors = vi.fn();
  el.addEventListener('war-icon-button-action-error', errors);
  await new Promise((r) => setTimeout(r, 1600));
  click(el);
  await flush(el);
  await flush(el);
  expect(errors).toHaveBeenCalledTimes(1);
  expect(base(el).getAttribute('data-state')).toBe('error');
});

test('ICON-A03-F06 confirm needs a second click and cancels on Escape', async () => {
  const el = await add({ confirm: 'Delete?' });
  const spy = vi.fn();
  el.addEventListener('war-icon-button-click', spy);
  click(el);
  await el.updateComplete;
  expect(spy).not.toHaveBeenCalled();
  expect(base(el).hasAttribute('data-confirming')).toBe(true);
  el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await el.updateComplete;
  expect(base(el).hasAttribute('data-confirming')).toBe(false);
  click(el);
  click(el);
  expect(spy).toHaveBeenCalledTimes(1);
});

test('ICON-A03-F07/F08 long press repeats and secondary actions', async () => {
  vi.useFakeTimers();
  const el = await add({ 'long-press': '300', repeat: '100', secondary: '' });
  const rep = vi.fn();
  const sec = vi.fn();
  el.addEventListener('war-icon-button-repeat', rep);
  el.addEventListener('war-icon-button-secondary', sec);
  el.dispatchEvent(new Event('pointerdown'));
  vi.advanceTimersByTime(560);
  el.dispatchEvent(new Event('pointerup'));
  vi.advanceTimersByTime(500);
  expect(rep).toHaveBeenCalledTimes(2);
  el.dispatchEvent(new MouseEvent('dblclick'));
  el.dispatchEvent(new MouseEvent('contextmenu', { cancelable: true }));
  expect(
    sec.mock.calls.map(
      (c) => (c[0] as CustomEvent<{ kind: string }>).detail.kind,
    ),
  ).toEqual(['double-click', 'context']);
  vi.useRealTimers();
});

test('ICON-A03-F10 throttle and debounce limit repeat clicks', async () => {
  vi.useFakeTimers();
  const t = await add({ throttle: '500' });
  const a = vi.fn();
  t.addEventListener('war-icon-button-click', a);
  click(t);
  click(t);
  expect(a).toHaveBeenCalledTimes(1);
  const d = await add({ debounce: '200' });
  const b = vi.fn();
  d.addEventListener('war-icon-button-click', b);
  click(d);
  click(d);
  vi.advanceTimersByTime(250);
  expect(b).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('ICON-A03-F11 shortcut triggers once and reports conflicts', async () => {
  const a = await add({ shortcut: 'Ctrl+K' });
  const conflicts = vi.fn();
  const b = new WarIconButton();
  b.setAttribute('label', 'B');
  b.setAttribute('shortcut', 'ctrl+k');
  b.addEventListener('war-icon-button-shortcut-conflict', conflicts);
  document.body.append(b);
  await b.updateComplete;
  const hitA = vi.fn();
  const hitB = vi.fn();
  a.addEventListener('war-icon-button-click', hitA);
  b.addEventListener('war-icon-button-click', hitB);
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true }),
  );
  expect(hitA).toHaveBeenCalledTimes(1);
  expect(hitB).not.toHaveBeenCalled();
  expect(conflicts).toHaveBeenCalledTimes(1);
  expect(base(a).getAttribute('aria-keyshortcuts')).toBe('Ctrl+K');
});

test('ICON-A03-F12 menu toggles with aria-expanded and closes on Escape', async () => {
  const el = await add({ menu: '' });
  expect(base(el).getAttribute('aria-haspopup')).toBe('menu');
  click(el);
  await el.updateComplete;
  expect(base(el).getAttribute('aria-expanded')).toBe('true');
  expect(
    el.shadowRoot!.querySelector('[part=menu]')!.hasAttribute('hidden'),
  ).toBe(false);
  el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await el.updateComplete;
  expect(base(el).getAttribute('aria-expanded')).toBe('false');
});
