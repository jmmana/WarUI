import { afterEach, expect, it } from 'vitest';
import { localeWatcherCount } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  SKELETON_DICTIONARIES,
  SKELETON_LOCALES,
  formatLabelCount,
  resetSkeletonLocales,
  resolveSkeletonStrings,
} from './skeleton-i18n.js';
import { WarSkeleton } from './war-skeleton.js';

async function mount(
  attributes: Record<string, string> = {},
  props: Partial<WarSkeleton> = {},
  parent: Element = document.body,
  child?: Node,
) {
  const el = new WarSkeleton();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  Object.assign(el, props);
  if (child) el.append(child);
  parent.append(el);
  await el.updateComplete;
  return el;
}
const settle = () => new Promise<void>((done) => setTimeout(done, 0));
const part = (el: WarSkeleton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`);
const placeholder = (el: WarSkeleton) => part(el, 'placeholder')!;
const css = () =>
  WarSkeleton.styles
    .map((style) => (style as unknown as { cssText: string }).cssText ?? '')
    .join('');
const lines = (el: WarSkeleton) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part=line]'),
];

afterEach(() => {
  WarUIConfig.reset();
  resetSkeletonLocales();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  document.body.replaceChildren();
});

// SKEL-A07-F01 RTL layout mirroring
it('SKEL-A07-F01: explicit ltr, rtl and auto set the direction of the placeholder', async () => {
  for (const variant of ['list-item', 'card']) {
    const ltr = await mount({ dir: 'ltr' }, { loading: true, variant });
    const rtl = await mount({ dir: 'rtl' }, { loading: true, variant });
    expect(placeholder(ltr).getAttribute('dir')).toBe('ltr');
    expect(placeholder(rtl).getAttribute('dir')).toBe('rtl');
  }
  const auto = await mount({ dir: 'auto', locale: 'ar' }, { loading: true });
  expect(auto.resolvedDirection).toBe('rtl');
  const latin = await mount({ dir: 'auto', locale: 'en' }, { loading: true });
  expect(latin.resolvedDirection).toBe('ltr');
});

it('SKEL-A07-F01: layout uses logical properties and the avatar column follows the direction', () => {
  const sheet = css();
  expect(sheet).not.toMatch(/(?:margin|padding|border)-(?:left|right)/);
  expect(sheet).not.toMatch(/(?:^|[\s;{])(?:left|right)\s*:/);
  expect(sheet).toMatch(/\.item\.list-item\s*\{[^}]*grid-template-columns:\s*auto 1fr/);
});

it('SKEL-A07-F01: an rtl skeleton inside an ltr container and the reverse resolve on their own', async () => {
  document.documentElement.dir = 'ltr';
  const box = document.createElement('div');
  box.dir = 'ltr';
  document.body.append(box);
  const nested = await mount({ dir: 'rtl' }, { loading: true }, box);
  expect(nested.resolvedDirection).toBe('rtl');
  const rtlBox = document.createElement('div');
  rtlBox.dir = 'rtl';
  document.body.append(rtlBox);
  const inherited = await mount({}, { loading: true }, rtlBox);
  expect(inherited.resolvedDirection).toBe('rtl');
  const back = await mount({ dir: 'ltr' }, { loading: true }, rtlBox);
  expect(back.resolvedDirection).toBe('ltr');
});

it('SKEL-A07-F01: dimensions and aria-hidden stay the same in ltr and rtl', async () => {
  const props = { loading: true, variant: 'list-item', width: '12rem', lines: 3 };
  const ltr = await mount({ dir: 'ltr' }, props);
  const rtl = await mount({ dir: 'rtl' }, props);
  expect(placeholder(rtl).getAttribute('style')).toBe(
    placeholder(ltr).getAttribute('style'),
  );
  expect(lines(rtl).length).toBe(lines(ltr).length);
  for (const el of [ltr, rtl])
    expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
});

// SKEL-A07-F02 wave direction
it('SKEL-A07-F02: the wave sweeps with the reading direction and stops under reduced motion', () => {
  const sheet = css();
  expect(sheet).toMatch(
    /\.placeholder\[dir='rtl'\] \.block::after\s*\{[^}]*animation-name:\s*war-skeleton-wave-rtl/,
  );
  expect(sheet).toMatch(
    /\.placeholder\[dir='ltr'\] \.block::after\s*\{[^}]*animation-name:\s*war-skeleton-wave/,
  );
  expect(sheet).toMatch(/@keyframes war-skeleton-wave-rtl\s*\{\s*from\s*\{[^}]*translateX\(100%\)/);
  expect(sheet).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*\.block::after[\s\S]*animation:\s*none !important/);
});

it('SKEL-A07-F02: switching dir while the wave runs updates the sweep for every shape', async () => {
  for (const variant of ['text', 'rect', 'card']) {
    const el = await mount({ animation: 'wave' }, { loading: true, variant });
    expect(placeholder(el).getAttribute('dir')).toBe('ltr');
    el.setAttribute('dir', 'rtl');
    await settle();
    await el.updateComplete;
    expect(placeholder(el).getAttribute('dir')).toBe('rtl');
    expect(el.shadowRoot!.querySelectorAll('.block').length).toBeGreaterThan(0);
    expect(el.loading).toBe(true);
  }
});

// SKEL-A07-F03 localized labels
it('SKEL-A07-F03: the locale comes from locale, i18n, config, the lang ancestor, then en', async () => {
  const bare = await mount({}, { loading: true });
  expect(bare.resolvedLocale).toBe('en');
  document.documentElement.lang = 'de';
  expect(bare.resolvedLocale).toBe('de');
  WarUIConfig.set({ locale: 'fr' });
  expect(bare.resolvedLocale).toBe('fr');
  bare.i18n = { locale: 'es' };
  expect(bare.resolvedLocale).toBe('es');
  bare.locale = 'ja';
  expect(bare.resolvedLocale).toBe('ja');
});

it('SKEL-A07-F03: ships 20 languages with both strings', () => {
  expect(SKELETON_LOCALES.length).toBeGreaterThanOrEqual(20);
  for (const code of [
    'en', 'es', 'fr', 'de', 'pt', 'it', 'nl', 'pl', 'ru', 'uk', 'ar', 'he',
    'ja', 'ko', 'zh-CN', 'zh-TW', 'hi', 'tr', 'vi', 'id',
  ]) {
    const dictionary = SKELETON_DICTIONARIES[code];
    expect(dictionary?.loadingLabel, code).toBeTruthy();
    expect(dictionary?.completeLabel, code).toBeTruthy();
  }
});

it('SKEL-A07-F03: regional subtags use the base dictionary and unknown codes fall back to en', () => {
  for (const [tag, base] of [['es-MX', 'es'], ['pt-BR', 'pt'], ['ar-SA', 'ar'], ['zh-Hant-HK', 'zh-TW'], ['zh-SG', 'zh-CN']] as const)
    expect(resolveSkeletonStrings(tag)).toEqual(SKELETON_DICTIONARIES[base]);
  expect(resolveSkeletonStrings('zz-ZZ')).toEqual(SKELETON_DICTIONARIES.en);
});

it('SKEL-A07-F03: the English default labels are localized and custom text is not', async () => {
  const es = await mount(
    { locale: 'fr', 'loading-label': 'Loading', 'announce-complete': '' },
    { loading: true },
  );
  expect(part(es, 'label')!.textContent).toBe('Chargement en cours');
  const custom = await mount(
    { locale: 'fr', 'loading-label': 'Loading orders' },
    { loading: true },
  );
  expect(part(custom, 'label')!.textContent).toBe('Loading orders');
});

it('SKEL-A07-F03: announceComplete speaks in the active locale', async () => {
  for (const [locale, text] of [['es', 'Contenido cargado'], ['de', 'Inhalt geladen'], ['ja', 'コンテンツを読み込みました']]) {
    const el = await mount({ locale: locale!, 'announce-complete': '' }, { loading: true });
    el.loading = false;
    await el.updateComplete;
    const region = part(el, 'announcement')!;
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent.trim()).toBe(text);
  }
});

it('SKEL-A07-F03: partial i18n overrides and registerLocale keep the other strings', async () => {
  const el = await mount(
    { locale: 'es', 'announce-complete': '' },
    { loading: true, i18n: { loadingLabel: 'Un momento' } },
  );
  expect(part(el, 'label')!.textContent).toBe('Un momento');
  expect(el.strings.completeLabel).toBe('Contenido cargado');
  const stop = WarSkeleton.registerLocale('es', { completeLabel: 'Listo' });
  await settle();
  await el.updateComplete;
  expect(el.strings.completeLabel).toBe('Listo');
  expect(resolveSkeletonStrings('es-MX').completeLabel).toBe('Listo');
  WarSkeleton.registerLocale('xx', { loadingLabel: 'Xx', completeLabel: 'Done xx' });
  expect(resolveSkeletonStrings('xx').loadingLabel).toBe('Xx');
  stop();
  expect(resolveSkeletonStrings('es').completeLabel).toBe('Contenido cargado');
});

it('SKEL-A07-F03: an unsupported or malformed locale falls back safely', async () => {
  expect((await mount({ locale: 'zz' }, { loading: true })).strings.completeLabel).toBe('Content loaded');
  expect((await mount({ locale: 'not a locale!!' }, { loading: true })).resolvedLocale).toBe('en');
});

// SKEL-A07-F04 runtime lang and dir
it('SKEL-A07-F04: lang and dir mutations on html update layout and strings and keep loading', async () => {
  const child = document.createElement('p');
  child.textContent = 'Loaded';
  const el = await mount({ 'loading-label': 'Loading' }, { loading: true }, document.body, child);
  expect(placeholder(el).getAttribute('dir')).toBe('ltr');
  expect(part(el, 'label')!.textContent).toBe('Loading');
  document.documentElement.lang = 'ar-SA';
  document.documentElement.dir = 'rtl';
  await settle();
  await el.updateComplete;
  expect(placeholder(el).getAttribute('dir')).toBe('rtl');
  expect(part(el, 'label')!.textContent).toBe('جارٍ التحميل');
  expect(el.loading).toBe(true);
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(child.isConnected).toBe(true);
});

it('SKEL-A07-F04: mutations on an ancestor are observed and rapid toggling ends in the last state', async () => {
  const box = document.createElement('div');
  document.body.append(box);
  const el = await mount({}, { loading: true }, box);
  for (let index = 0; index < 6; index++) box.dir = index % 2 ? 'ltr' : 'rtl';
  box.dir = 'rtl';
  box.lang = 'es';
  await settle();
  await el.updateComplete;
  expect(placeholder(el).getAttribute('dir')).toBe('rtl');
  expect(el.resolvedLocale).toBe('es');
  expect(el.loading).toBe(true);
});

it('SKEL-A07-F04: the observer is released when the element is disconnected', async () => {
  const before = localeWatcherCount();
  const el = await mount({}, { loading: true });
  expect(localeWatcherCount()).toBe(before + 1);
  el.remove();
  expect(localeWatcherCount()).toBe(before);
  el.setAttribute('lang', 'fr');
  document.body.append(el);
  await el.updateComplete;
  expect(localeWatcherCount()).toBe(before + 1);
});

// SKEL-A07-F05 bidi isolation
it('SKEL-A07-F05: mixed-direction labels are isolated with dir="auto" and keep their text', async () => {
  const label = 'جاري تحميل 12 عنصرًا';
  const el = await mount({ dir: 'ltr', 'loading-label': label, 'announce-complete': '', 'complete-label': '2026 — تم التحميل' }, { loading: true });
  const bdi = part(el, 'label')!.querySelector('bdi')!;
  expect(bdi.getAttribute('dir')).toBe('auto');
  expect(bdi.textContent).toBe(label);
  expect(placeholder(el).getAttribute('dir')).toBe('ltr');
  expect(css()).toMatch(/\.sr-only bdi\s*\{[^}]*unicode-bidi:\s*isolate/);
  el.loading = false;
  await el.updateComplete;
  const done = part(el, 'announcement')!.querySelector('bdi')!;
  expect(done.getAttribute('dir')).toBe('auto');
  expect(done.textContent).toBe('2026 — تم التحميل');
});

it('SKEL-A07-F05: dir="auto" on the host follows the label and works on ltr and rtl pages', async () => {
  const arabic = await mount({ dir: 'auto', 'loading-label': '2026 — جاري التحميل' }, { loading: true });
  expect(arabic.resolvedDirection).toBe('rtl');
  document.documentElement.dir = 'rtl';
  const latin = await mount({ dir: 'auto', 'loading-label': 'Loading 12 items' }, { loading: true });
  expect(latin.resolvedDirection).toBe('ltr');
});

// SKEL-A07-F06 locale-aware counts
it('SKEL-A07-F06: {count} uses Intl.NumberFormat for the locale and updates on change', async () => {
  const el = await mount(
    { 'loading-label': 'Loading {count} rows', 'label-count': '1250', locale: 'en-US' },
    { loading: true },
  );
  expect(part(el, 'label')!.textContent).toBe(`Loading ${new Intl.NumberFormat('en-US').format(1250)} rows`);
  for (const locale of ['de-DE', 'ar-SA']) {
    el.locale = locale;
    await el.updateComplete;
    expect(part(el, 'label')!.textContent).toContain(new Intl.NumberFormat(locale).format(1250));
  }
});

it('SKEL-A07-F06: zero, large and invalid counts are safe and a malformed locale falls back', () => {
  expect(formatLabelCount(0, 'en-US')).toBe('0');
  expect(formatLabelCount(1234567890123, 'en-US')).toBe('1,234,567,890,123');
  expect(formatLabelCount(Number.NaN, 'en-US')).toBe('0');
  expect(formatLabelCount(-4, 'en-US')).toBe('0');
  expect(formatLabelCount(1250, 'not a locale!!')).toBe('1,250');
});

// SKEL-A07-F07 line rhythm
it('SKEL-A07-F07: line pitch tokens give tall scripts room and densities change it', async () => {
  const sheet = css();
  expect(sheet).toMatch(/--_pitch:\s*var\(--war-skeleton-line-pitch,\s*1\.625em\)/);
  expect(sheet).toMatch(/\[density='compact'\]\)\s*\{[^}]*1\.4em/);
  expect(sheet).toMatch(/\[density='spacious'\]\)\s*\{[^}]*1\.9em/);
  expect(sheet).toContain('calc(var(--_pitch) - var(--_lh))');
  const el = await mount({ density: 'bogus' }, { loading: true });
  expect(el.getDensity()).toBe('comfortable');
  el.density = 'spacious';
  expect(el.getDensity()).toBe('spacious');
});

it('SKEL-A07-F07: placeholder lines stay hidden and content shows when loaded', async () => {
  const text = document.createElement('p');
  text.textContent = 'こんにちは';
  const el = await mount({ lines: '4' }, { loading: true }, document.body, text);
  expect(lines(el).length).toBe(4);
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content')!.hidden).toBe(false);
});

// SKEL-A07-F08 font stack
it('SKEL-A07-F08: a multi-script system stack is the default and the variable overrides it', () => {
  const sheet = css();
  expect(sheet).toMatch(/font-family:\s*var\(--war-skel-font-family/);
  for (const family of ['Noto Sans Arabic', 'Noto Sans Devanagari', 'Hiragino Sans', 'Noto Sans Hebrew'])
    expect(sheet).toContain(family);
  expect(sheet).not.toContain('@font-face');
  expect(sheet).not.toMatch(/url\(/);
  expect(sheet).not.toMatch(/https?:/);
});

// SKEL-A07-F09 last line
it('SKEL-A07-F09: only the last line is shorter and it aligns to the start edge', async () => {
  const el = await mount({ 'last-line-width': '60%', lines: '3' }, { loading: true });
  const widths = lines(el).map((line) => line.style.inlineSize);
  expect(widths).toEqual(['', '', '60%']);
  expect(css()).toMatch(/\.line\s*\{[^}]*inline-size:\s*100%[^}]*justify-self:\s*start/);
  el.setAttribute('dir', 'rtl');
  el.lastLineWidth = '40%';
  await el.updateComplete;
  expect(placeholder(el).getAttribute('dir')).toBe('rtl');
  expect(lines(el)[2]!.style.inlineSize).toBe('40%');
});

it('SKEL-A07-F09: a single line keeps its full width', async () => {
  const el = await mount({ 'last-line-width': '70%', lines: '1' }, { loading: true });
  expect(lines(el).length).toBe(1);
  expect(lines(el)[0]!.style.inlineSize).toBe('');
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
});

// SKEL-A07-F10 aria-busy across locale switches
it('SKEL-A07-F10: switching locale keeps loading and aria-busy and updates strings immediately', async () => {
  const el = await mount({ 'loading-label': 'Loading', locale: 'en' }, { loading: true });
  for (const [locale, text] of [['es', 'Cargando'], ['fr', 'Chargement en cours'], ['de', 'Wird geladen']]) {
    el.locale = locale!;
    await el.updateComplete;
    expect(part(el, 'label')!.textContent).toBe(text);
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(el.loading).toBe(true);
  }
  el.setAttribute('lang', 'es');
  await settle();
  expect(el.getAttribute('aria-busy')).toBe('true');
});

it('SKEL-A07-F10: switching locale after a completed load stays idle and follows WarUIConfig', async () => {
  const el = await mount({ 'announce-complete': '' }, { loading: true });
  el.loading = false;
  await el.updateComplete;
  WarUIConfig.set({ locale: 'fr' });
  await settle();
  await el.updateComplete;
  expect(el.resolvedLocale).toBe('fr');
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(el.loading).toBe(false);
  expect(el.completeText).toBe('Contenu chargé');
});

// SKEL-A07-F11 locale-independent geometry
it('SKEL-A07-F11: placeholder geometry does not depend on locale or label length', async () => {
  const props = { loading: true, variant: 'card', width: '16rem', height: '5rem', lines: 3 };
  const markup: string[] = [];
  for (const locale of ['en', 'de', 'es']) {
    const el = await mount({ locale, 'loading-label': 'Loading' }, props);
    const clone = placeholder(el).cloneNode(true) as HTMLElement;
    markup.push(clone.outerHTML.replace(/<!--[\s\S]*?-->/g, ''));
    expect(placeholder(el).style.getPropertyValue('--_w')).toBe('16rem');
    expect(placeholder(el).style.getPropertyValue('--_h')).toBe('5rem');
  }
  expect(new Set(markup).size).toBe(1);
});

it('SKEL-A07-F11: the localized label is out of flow and the sheet has no literal colours', () => {
  const sheet = css();
  expect(sheet).toMatch(/\.sr-only\s*\{[^}]*position:\s*absolute/);
  expect(sheet).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  expect(sheet).not.toMatch(/\brgba?\(/);
});

// SKEL-A07-F12 card header symmetry
it('SKEL-A07-F12: the card variant mirrors in rtl and reveals loaded content', async () => {
  const body = document.createElement('p');
  body.textContent = 'Card';
  const el = await mount({ dir: 'rtl' }, { loading: true, variant: 'card' }, document.body, body);
  expect(placeholder(el).getAttribute('dir')).toBe('rtl');
  expect(el.shadowRoot!.querySelector('.card [part~=media]')).not.toBeNull();
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content')!.hidden).toBe(false);
  expect(part(el, 'content')!.getAttribute('aria-hidden')).toBeNull();
});

it('SKEL-A07-F12: a card that is already loaded in rtl renders only its content', async () => {
  const el = await mount({ dir: 'rtl' }, { loading: false, variant: 'card' });
  expect(el.getPlaceholderCount()).toBe(0);
  expect(el.shadowRoot!.querySelector('.card')).toBeNull();
  expect(el.getAttribute('aria-busy')).toBe('false');
});
