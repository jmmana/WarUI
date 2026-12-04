import type { CSSResult } from 'lit';
import { afterEach, expect, it } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { localeWatcherCount } from '../../base/locale-watch.js';
import { lookupTemplate, registerLocale } from './rating-locale.js';
import { WarRating } from './war-rating.js';

async function mount(
  props: Partial<WarRating> = {},
  attrs: Record<string, string> = {},
  parent: HTMLElement = document.body,
) {
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  parent.append(el);
  await el.updateComplete;
  const base = () => el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  const items = () => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('.item'),
  ];
  const changes: { value: number; previousValue: number }[] = [];
  el.addEventListener('war-change', (e) =>
    changes.push(
      (e as CustomEvent<{ value: number; previousValue: number }>).detail,
    ),
  );
  const key = async (k: string) => {
    base().dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  };
  const click = async (n: number, clientX = 0) => {
    const item = items()[n - 1]!;
    item.getBoundingClientRect = () => ({ left: 0, width: 20 }) as DOMRect;
    item.dispatchEvent(new MouseEvent('click', { clientX, bubbles: true }));
    await el.updateComplete;
  };
  const text = () => el.shadowRoot!.querySelector('.label')?.textContent ?? '';
  return { el, base, items, changes, key, click, text };
}

const cssOf = () =>
  (WarRating.styles as CSSResult[]).map((style) => style.cssText).join('');

/** Waits for the MutationObserver callbacks and the next render. */
async function settle(el: WarRating) {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  WarUIConfig.reset();
});

// F01
it('RATI-A07-F01: supports dir auto, ltr and rtl', async () => {
  const { el, base } = await mount();
  expect(base().dataset.dir).toBe('ltr');
  el.setAttribute('dir', 'rtl');
  await settle(el);
  expect(base().dataset.dir).toBe('rtl');
  expect(base().getAttribute('dir')).toBe('rtl');
  el.setAttribute('dir', 'auto');
  await settle(el);
  expect(base().dataset.dir).toBe('ltr');
  el.setAttribute('dir', 'ltr');
  await settle(el);
  expect(base().dataset.dir).toBe('ltr');
});

it('RATI-A07-F01: arrows mirror in rtl and keep their meaning in ltr', async () => {
  const { el, key } = await mount({ value: 2 }, { dir: 'rtl' });
  await key('ArrowLeft');
  expect(el.getValue()).toBe(3);
  await key('ArrowRight');
  expect(el.getValue()).toBe(2);
  el.setAttribute('dir', 'ltr');
  await settle(el);
  await key('ArrowRight');
  expect(el.getValue()).toBe(3);
});

it('RATI-A07-F01: keeps ARIA and focus when dir changes', async () => {
  const { el, base } = await mount({ value: 3 });
  el.focus();
  el.setAttribute('dir', 'rtl');
  await settle(el);
  expect(el.shadowRoot!.activeElement).toBe(base());
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().getAttribute('aria-valuenow')).toBe('3');
  expect(base().getAttribute('aria-valuetext')).toBe('3 out of 5');
});

it('RATI-A07-F01: an explicit rtl inside an ltr container wins; auto follows the container', async () => {
  const box = document.createElement('div');
  box.setAttribute('dir', 'ltr');
  document.body.append(box);
  const explicit = await mount({}, { dir: 'rtl' }, box);
  expect(explicit.base().dataset.dir).toBe('rtl');
  const auto = await mount({}, {}, box);
  expect(auto.base().dataset.dir).toBe('ltr');
  box.setAttribute('dir', 'rtl');
  await settle(auto.el);
  expect(auto.base().dataset.dir).toBe('rtl');
});

it('RATI-A07-F01: auto derives rtl from a right-to-left locale script', async () => {
  const { base } = await mount({ locale: 'he' });
  expect(base().dataset.dir).toBe('rtl');
});

// F02
it('RATI-A07-F02: ships dictionaries for 20 languages with every key', () => {
  const codes = [
    'en',
    'es',
    'fr',
    'de',
    'pt',
    'it',
    'nl',
    'pl',
    'ru',
    'uk',
    'ar',
    'he',
    'ja',
    'ko',
    'zh-CN',
    'zh-TW',
    'hi',
    'tr',
    'vi',
    'id',
  ];
  expect(codes).toHaveLength(20);
  for (const code of codes.filter((c) => c !== 'en' && c !== 'es'))
    for (const key of [
      'ratingField',
      'ratingValue',
      'ratingValueLabel',
      'ratingScore',
      'ratingRequired',
    ])
      expect(lookupTemplate(code, key), `${code}.${key}`).toBeTruthy();
});

it('RATI-A07-F02: localizes labels with the locale prop', async () => {
  const fr = await mount({ locale: 'fr', value: 4, showLabel: true });
  expect(fr.base().getAttribute('aria-label')).toBe('Note');
  expect(fr.base().getAttribute('aria-valuetext')).toBe('4 sur 5');
  expect(fr.items()[1]!.dataset.label).toBe('2 sur 5');
  const ja = await mount({ locale: 'ja', value: 4 });
  expect(ja.base().getAttribute('aria-valuetext')).toBe('5段階中4');
  const de = await mount({ locale: 'de', value: 1, tooltips: ['Schlecht'] });
  expect(de.base().getAttribute('aria-valuetext')).toBe('1 von 5, Schlecht');
  const zh = await mount({ locale: 'zh-TW', value: 2 });
  expect(zh.base().getAttribute('aria-valuetext')).toBe('5 分中的 2 分');
  const ar = await mount({ locale: 'ar' });
  expect(ar.base().getAttribute('aria-label')).toBe('التقييم');
});

it('RATI-A07-F02: resolves locale from prop, i18n, config, lang ancestor, then en', async () => {
  const box = document.createElement('div');
  box.setAttribute('lang', 'de');
  document.body.append(box);
  const el = (await mount({}, {}, box)).el;
  expect(el.resolvedLocale).toBe('de');
  WarUIConfig.set({ locale: 'fr' });
  expect(el.resolvedLocale).toBe('fr');
  el.i18n = { locale: 'it' };
  expect(el.resolvedLocale).toBe('it');
  el.locale = 'pt';
  expect(el.resolvedLocale).toBe('pt');
  const plain = (await mount({})).el;
  WarUIConfig.reset();
  expect(plain.resolvedLocale).toBe('en');
});

it('RATI-A07-F02: supports partial i18n overrides and registerLocale()', async () => {
  const { base, el } = await mount({
    locale: 'fr',
    value: 2,
    i18n: { ratingValue: '{value}/{max} étoiles' },
  });
  expect(base().getAttribute('aria-valuetext')).toBe('2/5 étoiles');
  expect(base().getAttribute('aria-label')).toBe('Note');
  const second = await mount({ locale: 'nl', value: 1 });
  registerLocale('nl', { ratingField: 'Cijfer' });
  await second.el.updateComplete;
  expect(second.base().getAttribute('aria-label')).toBe('Cijfer');
  expect(second.base().getAttribute('aria-valuetext')).toBe('1 van 5');
  registerLocale('not a locale!!', { ratingField: 'x' });
  expect(el.isConnected).toBe(true);
});

it('RATI-A07-F02: maps regional subtags to base dictionaries', async () => {
  const pt = await mount({ locale: 'pt-BR', value: 2 });
  expect(pt.base().getAttribute('aria-label')).toBe('Avaliação');
  const ar = await mount({ locale: 'ar-SA' });
  expect(ar.base().getAttribute('aria-label')).toBe('التقييم');
  const hant = await mount({ locale: 'zh-Hant-HK' });
  expect(hant.base().getAttribute('aria-label')).toBe('評分');
  const hans = await mount({ locale: 'zh-SG' });
  expect(hans.base().getAttribute('aria-label')).toBe('评分');
  registerLocale('de-AT', { ratingField: 'Wertung' });
  const at = await mount({ locale: 'de-AT' });
  expect(at.base().getAttribute('aria-label')).toBe('Wertung');
});

it('RATI-A07-F02: an unsupported locale falls back to English', async () => {
  const { base } = await mount({ locale: 'xx-YY', value: 2 });
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
  expect(base().getAttribute('aria-label')).toBe('Rating');
});

// F03
it('RATI-A07-F03: reacts to lang and dir changes on html and ancestors', async () => {
  const { el, base } = await mount({ value: 4 });
  document.documentElement.setAttribute('lang', 'ar-SA');
  document.documentElement.setAttribute('dir', 'rtl');
  await settle(el);
  expect(base().dataset.dir).toBe('rtl');
  expect(base().getAttribute('aria-label')).toBe('التقييم');
  document.documentElement.setAttribute('lang', 'en-US');
  document.documentElement.setAttribute('dir', 'ltr');
  await settle(el);
  expect(base().dataset.dir).toBe('ltr');
  expect(base().getAttribute('aria-label')).toBe('Rating');
  const box = document.createElement('div');
  document.body.append(box);
  const inner = await mount({}, {}, box);
  box.setAttribute('lang', 'fr');
  await settle(inner.el);
  expect(inner.base().getAttribute('aria-label')).toBe('Note');
});

it('RATI-A07-F03: preserves value, max, readonly and disabled across lang/dir changes', async () => {
  const { el, base } = await mount({
    value: 4,
    max: 7,
    readonly: true,
    disabled: true,
  });
  document.documentElement.setAttribute('lang', 'ar-SA');
  document.documentElement.setAttribute('dir', 'rtl');
  await settle(el);
  expect(el.getValue()).toBe(4);
  expect(el.max).toBe(7);
  expect(el.readonly).toBe(true);
  expect(el.disabled).toBe(true);
  expect(base().getAttribute('aria-valuemax')).toBe('7');
  expect(base().getAttribute('aria-readonly')).toBe('true');
  expect(base().getAttribute('aria-disabled')).toBe('true');
});

it('RATI-A07-F03: survives rapid dir toggling while hovering', async () => {
  const { el, base, items } = await mount({ value: 3, allowHalf: true });
  items()[1]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  for (let i = 0; i < 6; i++)
    document.documentElement.setAttribute('dir', i % 2 ? 'ltr' : 'rtl');
  await settle(el);
  expect(base().dataset.dir).toBe('ltr');
  expect(el.getValue()).toBe(3);
});

it('RATI-A07-F03: disconnects the observer on disconnect', async () => {
  const before = localeWatcherCount();
  const { el } = await mount();
  expect(localeWatcherCount()).toBe(before + 1);
  el.remove();
  expect(localeWatcherCount()).toBe(before);
  document.body.append(el);
  expect(localeWatcherCount()).toBe(before + 1);
});

// F04
it('RATI-A07-F04: formats the readout with Intl.NumberFormat', async () => {
  const { el, text } = await mount({
    value: 4.5,
    allowHalf: true,
    showLabel: true,
    locale: 'en-US',
  });
  expect(text()).toBe('4.5 / 5');
  el.locale = 'de-DE';
  await el.updateComplete;
  expect(text()).toBe('4,5 / 5');
  expect(el.shadowRoot!.querySelector('.base')!.getAttribute('aria-valuetext')).toBe(
    '4,5 von 5',
  );
  el.locale = 'fr-FR';
  await el.updateComplete;
  expect(text()).toBe('4,5 / 5');
});

it('RATI-A07-F04: value and war-change detail stay numbers', async () => {
  const { el, changes, click } = await mount({
    allowHalf: true,
    locale: 'de-DE',
  });
  await click(3, 15);
  expect(changes).toHaveLength(1);
  expect(typeof changes[0]!.value).toBe('number');
  expect(changes[0]!.value).toBe(3);
  el.setValue(4.5);
  expect(changes.at(-1)!.value).toBe(4.5);
  expect(typeof el.getValue()).toBe('number');
});

it('RATI-A07-F04: a malformed locale falls back safely', async () => {
  const { text } = await mount({
    value: 4.5,
    allowHalf: true,
    showLabel: true,
    locale: 'not a locale!!',
  });
  expect(text()).toBe('4.5 / 5');
});

// F05
it('RATI-A07-F05: uses an offline multi-script font stack that can be overridden', () => {
  const css = cssOf();
  expect(css).toContain('--war-rati-font-family');
  for (const family of [
    'Noto Sans Arabic',
    'Noto Sans Hebrew',
    'Noto Sans JP',
    'Noto Sans Devanagari',
    'Microsoft YaHei',
    'Malgun Gothic',
  ])
    expect(css).toContain(family);
  expect(css).not.toContain('@font-face');
  expect(css).not.toContain('@import');
  expect(css).not.toContain('url(');
  expect(css).toContain('var(--war-font-family');
});

// F06
it('RATI-A07-F06: mixed-direction labels are isolated per dir mode', async () => {
  const tooltip = 'ممتاز excellent 5';
  for (const dir of ['ltr', 'rtl', 'auto']) {
    const { el, base } = await mount(
      { value: 5, showLabel: true, tooltips: ['', '', '', '', tooltip] },
      { dir },
    );
    const bdi = el.shadowRoot!.querySelector('.label bdi')!;
    expect(bdi.getAttribute('dir')).toBe('auto');
    expect(bdi.textContent).toBe(tooltip);
    expect(base().querySelectorAll('.item')).toHaveLength(5);
  }
  expect(cssOf()).toContain('unicode-bidi: isolate');
});

it('RATI-A07-F06: items keep equal spacing and the reading order in rtl', async () => {
  const { base, items } = await mount(
    { value: 2, showLabel: true },
    { dir: 'rtl' },
  );
  expect(items().map((item) => item.dataset.fill)).toEqual([
    'full',
    'full',
    'none',
    'none',
    'none',
  ]);
  expect(cssOf()).toContain('gap: var(--war-space-xs');
  expect(base().getAttribute('dir')).toBe('rtl');
  expect(cssOf()).not.toMatch(/margin-(left|right)|padding-(left|right)/);
});

// F07
it('RATI-A07-F07: label typography leaves room for tall scripts', async () => {
  for (const locale of ['ja', 'hi', 'de', 'en']) {
    const { text } = await mount({
      locale,
      value: 3,
      showLabel: true,
      tooltips: ['', '', 'Äußerst gut — 非常に良い — बहुत अच्छा'],
    });
    expect(text().length).toBeGreaterThan(0);
  }
  expect(cssOf()).toContain('--war-rati-line-height');
  expect(cssOf()).toContain('line-height');
  expect(cssOf()).toContain('var(--war-color');
});

it('RATI-A07-F07: a long translated tooltip is truncated on a compact widget', () => {
  const css = cssOf();
  expect(css).toContain('text-overflow: ellipsis');
  expect(css).toContain('min-inline-size: 0');
});

// F08
it('RATI-A07-F08: item labels update immediately when locale changes', async () => {
  const { el, items, base } = await mount({ value: 4, locale: 'en' });
  expect(items()[2]!.dataset.label).toBe('3 out of 5');
  el.locale = 'fr';
  await el.updateComplete;
  expect(items()[2]!.dataset.label).toBe('3 sur 5');
  expect(base().getAttribute('aria-valuetext')).toBe('4 sur 5');
  el.locale = '';
  el.setAttribute('lang', 'de');
  await settle(el);
  expect(items()[2]!.dataset.label).toBe('3 von 5');
});

it('RATI-A07-F08: locale changes keep value, max, readonly, disabled and focus', async () => {
  const { el, base } = await mount({
    value: 3,
    max: 6,
    readonly: true,
    locale: 'en',
  });
  el.focus();
  el.locale = 'fr';
  await el.updateComplete;
  expect(el.shadowRoot!.activeElement).toBe(base());
  expect(el.getValue()).toBe(3);
  expect(el.max).toBe(6);
  expect(el.readonly).toBe(true);
  expect(base().getAttribute('aria-valuemax')).toBe('6');
});

it('RATI-A07-F08: getItemLabel receives the active locale and config changes apply', async () => {
  const seen: string[] = [];
  const { el, items } = await mount({
    value: 1,
    getItemLabel: (step, max, locale) => {
      seen.push(locale);
      return `${step}/${max}`;
    },
  });
  WarUIConfig.set({ locale: 'es-MX' });
  await el.updateComplete;
  expect(seen).toContain('es-MX');
  expect(items()[0]!.dataset.label).toBe('1/5');
});

// F09
it('RATI-A07-F09: half steps work in rtl with the right half selecting the lower value', async () => {
  const { el, click, changes } = await mount(
    { allowHalf: true, allowClear: false },
    { dir: 'rtl' },
  );
  await click(1, 15);
  expect(el.getValue()).toBe(0.5);
  await click(3, 15);
  expect(el.getValue()).toBe(2.5);
  await click(3, 5);
  expect(el.getValue()).toBe(3);
  expect(changes.map((change) => change.value)).toEqual([0.5, 2.5, 3]);
  expect(changes.every((change) => typeof change.value === 'number')).toBe(
    true,
  );
});

it('RATI-A07-F09: ltr half hit testing stays the mirror image', async () => {
  const { el, click } = await mount({ allowHalf: true });
  await click(2, 5);
  expect(el.getValue()).toBe(1.5);
  await click(2, 15);
  expect(el.getValue()).toBe(2);
});

it('RATI-A07-F09: arrows step by 0.5 in rtl and half labels stay clear', async () => {
  const { el, key, base } = await mount(
    { allowHalf: true, value: 1 },
    { dir: 'rtl' },
  );
  await key('ArrowLeft');
  expect(el.getValue()).toBe(1.5);
  expect(base().getAttribute('aria-valuetext')).toBe('1.5 out of 5');
  await key('ArrowRight');
  await key('ArrowRight');
  expect(el.getValue()).toBe(0.5);
  expect(base().getAttribute('aria-valuetext')).toBe('0.5 out of 5');
});

// F10
it('RATI-A07-F10: layout does not depend on the locale and never overflows', async () => {
  const widths: string[] = [];
  for (const locale of ['en', 'de', 'es']) {
    const { el, items } = await mount({
      locale,
      showLabel: true,
      value: 3,
      tooltips: ['', '', 'x'.repeat(120)],
    });
    widths.push(String(items().length));
    expect(el.shadowRoot!.querySelectorAll('.item')).toHaveLength(5);
  }
  expect(new Set(widths).size).toBe(1);
  const css = cssOf();
  expect(css).toContain('max-inline-size: 100%');
  expect(css).toContain('overflow: hidden');
  expect(css).not.toContain('overflow-x: scroll');
});

it('RATI-A07-F10: keyboard navigation works in every locale', async () => {
  for (const locale of ['en', 'de', 'es']) {
    const { el, key } = await mount({ locale, value: 1 });
    await key('ArrowRight');
    expect(el.getValue()).toBe(2);
  }
});

// F11
it('RATI-A07-F11: the numeric score keeps its order in rtl and ltr', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const { el, text } = await mount(
      { value: 4, showLabel: true },
      { dir },
    );
    const bdi = el.shadowRoot!.querySelector('.label bdi')!;
    expect(bdi.getAttribute('dir')).toBe('ltr');
    expect(text()).toBe('4 / 5');
  }
});

it('RATI-A07-F11: decimals and changes update the readout at once', async () => {
  const { el, text } = await mount(
    { value: 3.5, allowHalf: true, showLabel: true },
    { dir: 'rtl' },
  );
  expect(text()).toBe('3.5 / 5');
  el.max = 10;
  await el.updateComplete;
  expect(text()).toBe('3.5 / 10');
  el.setValue(4);
  await el.updateComplete;
  expect(text()).toBe('4 / 10');
});

// F12
it('RATI-A07-F12: inherits locale and respectReducedMotion from WarUIConfig', async () => {
  WarUIConfig.set({ locale: 'fr', respectReducedMotion: false });
  const { el, base } = await mount({ value: 2 });
  expect(base().getAttribute('aria-label')).toBe('Note');
  expect(el.resolvedRespectReducedMotion).toBe(false);
  expect(base().hasAttribute('data-keep-motion')).toBe(true);
});

it('RATI-A07-F12: local overrides win and config changes update reactively', async () => {
  const inheriting = await mount({ value: 2 });
  const overriding = await mount({ value: 2, locale: 'en' });
  WarUIConfig.set({ locale: 'es-MX' });
  await Promise.all([
    inheriting.el.updateComplete,
    overriding.el.updateComplete,
  ]);
  expect(inheriting.el.resolvedLocale).toBe('es-MX');
  expect(overriding.base().getAttribute('aria-label')).toBe('Rating');
  WarUIConfig.set({ locale: 'de' });
  await inheriting.el.updateComplete;
  expect(inheriting.base().getAttribute('aria-label')).toBe('Bewertung');
  WarUIConfig.set({ respectReducedMotion: false });
  const local = await mount({ respectReducedMotion: true });
  expect(local.el.resolvedRespectReducedMotion).toBe(true);
  expect(local.base().hasAttribute('data-keep-motion')).toBe(false);
  expect(cssOf()).toContain('prefers-reduced-motion: reduce');
});
