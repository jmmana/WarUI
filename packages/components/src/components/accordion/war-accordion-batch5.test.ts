import { afterEach, expect, it, vi } from 'vitest';
import { html } from 'lit';
import { render } from '@lit-labs/ssr';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';
import { registerLocale } from './accordion-messages.js';
import { accordionCollator } from './accordion-intl.js';
import { WarTheme } from './accordion-theme.js';
import { accordionStyles, accordionItemStyles } from './accordion-styles.js';
import { setDevMode } from '../../base/dev-warn.js';

async function settle(element: WarAccordion): Promise<void> {
  await element.updateComplete;
  await Promise.all(element.getItems().map((item) => item.updateComplete));
  await element.updateComplete;
}
async function mount(): Promise<WarAccordion> {
  const element = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  element.items = [
    { id: 'a', header: 'Ärenden', content: 'First' },
    { id: 'z', header: 'Zebra', content: 'Second' },
  ];
  document.body.append(element);
  await settle(element);
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  setDevMode(false);
});

it('ACCO-A07-F09 selects plural forms, falls back and describes counts with locale digits', async () => {
  const element = await mount();
  element.locale = 'ar';
  element.showItemCount = true;
  element.messages = {
    itemCount: {
      zero: 'zero {count}',
      one: 'one {count}',
      two: 'two {count}',
      few: 'few {count}',
      many: 'many {count}',
      other: 'other {count}',
    },
  };
  for (const count of [0, 1, 2, 3, 11, 100, -3, 1.5, 1e12])
    expect(element.formatCount(count)).toBe(
      `${new Intl.PluralRules('ar').select(count)} ${new Intl.NumberFormat('ar').format(count)}`,
    );
  expect(element.formatCount(3, { other: '{count} fallback' })).toContain(
    'fallback',
  );
  element.locale = 'ja';
  expect(element.formatCount(1, { one: 'one', other: 'other' })).toBe('other');
  await settle(element);
  const item = element.getItems()[0]!;
  const button = item.shadowRoot!.querySelector('button')!;
  expect(button.getAttribute('aria-describedby')).toBeTruthy();
  expect(
    item.shadowRoot!.getElementById(button.getAttribute('aria-describedby')!)!
      .textContent,
  ).toBe('other 0');
  expect(button.getAttribute('aria-label')).toBeNull();
});

it('ACCO-A07-F10 sorts stably by locale, preserves keyed state and focus, and emits sort details', async () => {
  const element = await mount();
  const source = element.items;
  element.open('a');
  const focused = element.getItems()[0]!;
  focused.focus();
  const sorted = vi.fn<(event: Event) => void>();
  element.addEventListener('sort', sorted);
  element.sortBy = 'header';
  element.sortDirection = 'asc';
  element.locale = 'sv';
  await settle(element);
  expect(element.getItems().map((item) => item.value)).toEqual(['z', 'a']);
  expect(element.isExpanded('a')).toBe(true);
  expect(element.shadowRoot!.activeElement).toBe(focused);
  expect(
    (sorted.mock.calls.at(-1)![0] as unknown as CustomEvent).detail,
  ).toEqual({ field: 'header', direction: 'asc', locale: 'sv' });
  element.items = [
    { id: 'missing' },
    { id: 'one', header: 'same' },
    { id: 'two', header: 'same' },
  ];
  element.sortDirection = 'desc';
  await settle(element);
  expect(element.getItems().map((item) => item.value)).toEqual([
    'one',
    'two',
    'missing',
  ]);
  element.items = source;
  element.sortDirection = 'none';
  await settle(element);
  expect(element.getItems().map((item) => item.value)).toEqual(['a', 'z']);
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  element.sortLocale = 'zz';
  await settle(element);
  expect(warn).toHaveBeenCalled();
});

it('ACCO-A07-F11 passes collator options through and recovers from a throwing custom comparator', async () => {
  const element = await mount();
  element.items = [
    { id: 'ten', header: 'Item 10' },
    { id: 'two', header: 'Item 2' },
  ];
  element.sortBy = 'header';
  element.sortDirection = 'asc';
  element.sortCollatorOptions = {
    numeric: true,
    sensitivity: 'base',
    caseFirst: 'upper',
    ignorePunctuation: true,
  };
  await settle(element);
  expect(element.getItems()[0]!.value).toBe('two');
  expect(
    accordionCollator('en', element.sortCollatorOptions).resolvedOptions(),
  ).toMatchObject(element.sortCollatorOptions);
  element.sortCompare = (a, b) => String(a.id).localeCompare(String(b.id));
  await settle(element);
  expect(element.getItems()[0]!.value).toBe('ten');
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  element.sortCompare = () => {
    throw new Error('custom comparison');
  };
  await settle(element);
  expect(error).toHaveBeenCalled();
  expect(element.getItems().map((item) => item.value)).toEqual(['ten', 'two']);
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  expect(
    accordionCollator('en', {
      sensitivity: 'invalid',
    } as unknown as Intl.CollatorOptions).resolvedOptions().sensitivity,
  ).toBe('variant');
  expect(warn).toHaveBeenCalled();
});

it('ACCO-A07-F13 scopes language and direction to content or the whole item', async () => {
  const element = await mount();
  element.dir = 'ltr';
  element.items = [
    { id: 'ar', header: 'العربية', content: 'نص', dir: 'rtl', lang: 'ar' },
    { id: 'en', header: 'English' },
  ];
  element.locale = 'en';
  await settle(element);
  const item = element.getItems()[0]!;
  expect(item.lang).toBe('ar');
  expect(item.hasAttribute('dir')).toBe(false);
  expect(item.shadowRoot!.querySelector('.text')!.getAttribute('dir')).toBe(
    'rtl',
  );
  expect(
    item.shadowRoot!.querySelector('.panel-content')!.getAttribute('dir'),
  ).toBe('rtl');
  expect(element.getItems()[1]!.lang).toBe('en');
  element.itemContentDirMode = 'whole-item';
  await settle(element);
  expect(item.dir).toBe('rtl');
});

it('ACCO-A07-F14 formats immutable metadata and refreshes relative dates without remounting', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-05T12:00:00Z'));
  const element = await mount();
  const date = new Date('2026-01-02T12:00:00Z');
  element.locale = 'fa';
  element.numberingSystem = 'latn';
  element.headerMeta = { a: { count: 1234, date } };
  element.metaFormat = { date: { timeZone: 'UTC' } };
  await settle(element);
  const item = element.getItems()[0]!;
  expect(item.querySelector('time')!.dateTime).toBe(date.toISOString());
  expect(item.querySelector('[slot="metadata"]')!.textContent).toContain(
    new Intl.NumberFormat('fa', { numberingSystem: 'latn' }).format(1234),
  );
  element.metaFormat = { dateStyle: 'relative' };
  await settle(element);
  expect(item.querySelector('time')!.textContent).toBe(
    new Intl.RelativeTimeFormat('fa-u-nu-latn', { numeric: 'auto' }).format(
      -3,
      'day',
    ),
  );
  vi.setSystemTime(new Date('2026-01-06T12:00:00Z'));
  await vi.advanceTimersByTimeAsync(60_000);
  await settle(element);
  expect(element.getItems()[0]).toBe(item);
  expect(item.querySelector('time')!.textContent).toBe(
    new Intl.RelativeTimeFormat('fa-u-nu-latn', { numeric: 'auto' }).format(
      -4,
      'day',
    ),
  );
  expect(element.headerMeta.a!.date).toBe(date);
  element.headerMeta = { a: { date: 'invalid' } };
  await settle(element);
  expect(item.querySelector('time')!.hasAttribute('datetime')).toBe(false);
  expect(item.querySelector('time')!.textContent).toBe('Date unavailable');
});

it('ACCO-A07-F15 uses logical expansion and maps vertical writing keys', async () => {
  const element = await mount();
  element.writingModeAware = true;
  const native = globalThis.getComputedStyle;
  vi.spyOn(window, 'getComputedStyle').mockImplementation((node) =>
    node === element
      ? ({
          writingMode: 'vertical-rl',
          direction: 'ltr',
        } as unknown as CSSStyleDeclaration)
      : native(node),
  );
  expect(element.getWritingMode()).toBe('vertical-rl');
  await settle(element);
  element.getItems()[0]!.focus();
  element
    .getItems()[0]!
    .shadowRoot!.querySelector('button')!
    .dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        composed: true,
      }),
    );
  expect(element.shadowRoot!.activeElement).toBe(element.getItems()[1]);
  expect(accordionItemStyles.cssText).toContain('transition: block-size');
  expect(element.getItems()[0]!.hasAttribute('data-writing-mode-aware')).toBe(
    true,
  );
});

it('ACCO-A07-F16 mirrors horizontal layout and keyboard navigation in RTL', async () => {
  const element = await mount();
  element.orientation = 'horizontal';
  element.dir = 'rtl';
  await settle(element);
  expect(
    element
      .shadowRoot!.querySelector('.items')!
      .getAttribute('aria-orientation'),
  ).toBe('horizontal');
  expect(accordionStyles.cssText).toContain('flex-direction: row');
  expect(accordionItemStyles.cssText).toContain('transition: inline-size');
  expect(accordionItemStyles.cssText).toContain(
    "[data-orientation='horizontal']:dir(rtl)",
  );
  element.getItems()[0]!.focus();
  element
    .getItems()[0]!
    .shadowRoot!.querySelector('button')!
    .dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        composed: true,
      }),
    );
  expect(element.shadowRoot!.activeElement).toBe(element.getItems()[1]);
  element.dir = 'ltr';
  await settle(element);
  expect(element.shadowRoot!.querySelector('.items')!.getAttribute('dir')).toBe(
    'ltr',
  );
});

it('ACCO-A07-F17 truncates locale subtags, deduplicates diagnostics and preserves fallback language', async () => {
  registerLocale('pt', { empty: 'Vazio' });
  registerLocale('pt-BR', { search: 'Buscar' });
  registerLocale('zh-Hant', { empty: '空' });
  const element = await mount();
  element.items = [];
  element.locale = 'pt-BR';
  element.fallbackLocales = ['pt-BR', 'pt', 'en'];
  const missing = vi.fn();
  element.onMissingMessage = missing;
  await settle(element);
  expect(element.localizedMessages.search).toBe('Buscar');
  expect(element.localizedMessages.empty).toBe('Vazio');
  expect(
    element.shadowRoot!.querySelector('.empty')!.getAttribute('lang'),
  ).toBe('pt');
  expect(element.getMissingMessages()['pt-br']).toContain('empty');
  element.resolveMessage('empty');
  element.resolveMessage('empty');
  expect(
    missing.mock.calls.filter(
      ([key, locale]) => key === 'empty' && locale === 'pt-br',
    ),
  ).toHaveLength(1);
  element.locale = 'zh-Hant-TW';
  expect(element.resolveMessage('empty')).toEqual({
    text: '空',
    locale: 'zh-hant',
  });
  expect(element.resolveMessage('unknown').text).toBe('[unknown]');
  const warn = vi.spyOn(console, 'warn');
  element.resolveMessage('another-unknown');
  expect(warn).not.toHaveBeenCalled();
});

it('ACCO-A07-F18 keeps the full accessible header in ellipsis and clamp modes', async () => {
  const element = await mount();
  element.items = [
    { id: 'pseudo', header: '[Éxpàndëd sëctïön with a long title]' },
  ];
  element.messages = { empty: '[Émpty]', expand: '[Éxpànd]' };
  element.headerTextOverflow = 'ellipsis';
  await settle(element);
  const item = element.getItems()[0]!;
  const button = item.shadowRoot!.querySelector('button')!;
  expect(button.title).toBe(item.header);
  expect(button.textContent).toContain(item.header);
  expect(item.shadowRoot!.querySelector('[role="tooltip"]')!.textContent).toBe(
    item.header,
  );
  element.headerTextOverflow = 'clamp';
  element.headerMaxLines = 3;
  await settle(element);
  expect(item.getAttribute('header-text-overflow')).toBe('clamp');
  expect(item.shadowRoot!.querySelector('style')!.textContent).toContain(
    '--war-accordion-header-lines:3',
  );
  expect(accordionItemStyles.cssText).toContain(
    '-webkit-line-clamp: var(--war-accordion-header-lines, 2)',
  );
  expect(element.localizedMessages.expand).toBe('[Éxpànd]');
});

it('ACCO-A07-F20 renders SSR direction, language and expansion consistently and diagnoses mismatches', async () => {
  const output = [
    ...render(
      html`<war-accordion-list
        locale="he"
        ssr-dir-hint="rtl"
        .items=${[{ id: 'a', header: 'שלום' }]}
        .defaultExpanded=${['a']}
      ></war-accordion-list>`,
    ),
  ]
    .map((chunk) => {
      if (typeof chunk !== 'string')
        throw new TypeError('Expected synchronous SSR output');
      return chunk;
    })
    .join('');
  expect(output).toContain('dir="rtl"');
  expect(output).toContain('lang="he"');
  expect(output).toContain('aria-expanded="true"');
  const element = await mount();
  element.locale = 'he';
  element.ssrDirHint = 'rtl';
  await settle(element);
  expect(element.dir).toBe('rtl');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  element.dir = 'ltr';
  await settle(element);
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('direction mismatch'),
  );
});

it('ACCO-A08-F15 follows live system theme and contrast, with explicit override and cleanup', async () => {
  const dark = new EventTarget() as EventTarget & { matches: boolean };
  dark.matches = true;
  const contrast = new EventTarget() as EventTarget & { matches: boolean };
  contrast.matches = false;
  vi.stubGlobal('matchMedia', (query: string) =>
    query.includes('contrast') ? contrast : dark,
  );
  const remove = vi.spyOn(dark, 'removeEventListener');
  const element = await mount();
  const change = vi.fn<(event: Event) => void>();
  element.addEventListener('themeChange', change);
  element.theme = 'auto';
  await settle(element);
  expect(element.resolvedTheme).toBe('dark');
  expect(
    (change.mock.calls.at(-1)![0] as unknown as CustomEvent<{ source: string }>)
      .detail.source,
  ).toBe('system');
  contrast.matches = true;
  contrast.dispatchEvent(new Event('change'));
  await settle(element);
  expect(element.resolvedTheme).toBe('high-contrast');
  element.contrastMapping = false;
  await settle(element);
  expect(element.resolvedTheme).toBe('dark');
  element.theme = 'light';
  await settle(element);
  dark.matches = false;
  dark.dispatchEvent(new Event('change'));
  await settle(element);
  expect(element.resolvedTheme).toBe('light');
  element.remove();
  expect(remove).toHaveBeenCalled();
});

it('ACCO-A08-F19 inherits registered tokens, updates instances and falls back on removal', async () => {
  WarTheme.register('corporate', {
    extends: 'light',
    tokens: { '--war-space-sm': '9px' },
  });
  const element = await mount();
  element.theme = 'corporate';
  await settle(element);
  expect(WarTheme.resolve('corporate')['--war-color-surface']).toBe(
    WarTheme.resolve('light')['--war-color-surface'],
  );
  expect(element.shadowRoot!.querySelector('style')!.textContent).toContain(
    '--war-space-sm:9px',
  );
  const change = vi.fn<(event: Event) => void>();
  element.addEventListener('themeChange', change);
  WarTheme.register('corporate', {
    extends: 'dark',
    tokens: { '--war-space-sm': '12px' },
  });
  await settle(element);
  expect(element.shadowRoot!.querySelector('style')!.textContent).toContain(
    '--war-space-sm:12px',
  );
  expect(
    (change.mock.calls.at(-1)![0] as unknown as CustomEvent<{ source: string }>)
      .detail.source,
  ).toBe('registry');
  for (const name of ['light', 'dark', 'high-contrast', 'auto'])
    expect(() =>
      WarTheme.register(name, { extends: 'light', tokens: {} }),
    ).toThrow();
  expect(() =>
    WarTheme.register('corporate', { extends: 'corporate', tokens: {} }),
  ).toThrow('Circular');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarTheme.unregister('corporate');
  await settle(element);
  expect(element.theme).toBe('dark');
  expect(warn).toHaveBeenCalled();
});
