import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll as all,
  transferListButton as button,
  transferListKey as press,
  transferListMake as make,
  transferListPart as part,
  transferListRecord as record,
  transferListRow as row,
  transferListWords as words,
} from './transfer-test-kit.js';
import { WarTransferList } from './war-transfer-list.js';
import { transferListMessages } from './transfer-messages.js';
import {
  transferFirstStrong,
  transferLocaleChain,
  transferLocaleLoaded,
  transferPseudo,
  transferRegisterLocale,
  transferStripBidi,
} from './transfer-i18n.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});
const css = (): string =>
  (WarTransferList as unknown as { styles: Array<{ cssText: string }> }).styles
    .map((s) => s.cssText)
    .join('\n');
const active = (el: Element) =>
  el.shadowRoot?.activeElement as HTMLElement | null;
const search = async (el: WarTransferList, q: string) => {
  const input = part(
    el,
    '[data-side="source"] .search-input',
  ) as HTMLInputElement;
  input.value = q;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 5));
  await el.updateComplete;
};
const objs = (...labels: string[]) =>
  labels.map((label, i) => ({ key: i, label }));

test('TRAN-A09-F01 every string comes from the bundle and keys can be shown', async () => {
  const keys = (await make({}, words)).getMessageKeys();
  expect(keys).toEqual(Object.keys(transferListMessages));
  expect(keys).toEqual(
    expect.arrayContaining(['moveToTarget', 'sourceTitle', 'searchIn']),
  );
  const el = await make(
    { showMessageKeys: true, showMoveAll: true, searchable: true },
    words,
  );
  const names = all(el, '[aria-label]').map((n) =>
    n.getAttribute('aria-label'),
  );
  expect(names.length).toBeGreaterThan(3);
  for (const n of names)
    if (/[A-Za-z]/.test(n ?? ''))
      expect(n).toMatch(/⟦.+⟧|^(read|write|delete|share|audit)$/);
  expect(part(el, '[data-side="source"] .title')?.textContent).toContain(
    '⟦sourceTitle⟧',
  );
  const missing = vi.fn();
  el.onMissingMessage = missing;
  expect(el.resolveMessage('no_such_key')).toBeUndefined();
  expect(missing).toHaveBeenCalledWith('no_such_key', undefined);
});

test('TRAN-A09-F02 switching locale at runtime keeps the selection and fires once', async () => {
  const el = await make(
    {
      locale: 'en',
      defaultValue: ['read'],
      defaultSelectedKeys: { source: ['write'] },
    },
    words,
  );
  const seen = vi.fn();
  el.onLocaleChange = seen;
  const log = record(el, 'war-localechange');
  await el.setLocale('es');
  expect(seen).toHaveBeenCalledTimes(1);
  expect(log[0]).toMatchObject({ previous: 'en', next: 'es' });
  expect(part(el, '[data-side="source"] .title')?.textContent).toBe(
    'Disponibles',
  );
  expect(el.getValue()).toEqual(['read']);
  expect(el.getSelection('source')).toEqual(['write']);
  await el.setLocale('es');
  expect(seen).toHaveBeenCalledTimes(1);
});

test('TRAN-A09-F03 ICU plural forms follow the locale rules', async () => {
  const pl = await make(
    {
      locale: 'pl',
      messages: {
        selectedCount:
          '{count, plural, one {ONE} few {FEW} many {MANY} other {OTHER}}',
      },
    },
    words,
  );
  const f = (n: number) => pl.formatMessage('selectedCount', { count: n });
  expect([1, 2, 5, 22].map(f)).toEqual(['ONE', 'FEW', 'MANY', 'FEW']);
  const ar = await make(
    {
      locale: 'ar',
      messages: {
        selectedCount:
          '{count, plural, zero {Z} one {O} two {T} few {F} many {M} other {X}}',
      },
    },
    words,
  );
  expect(
    [0, 1, 2, 3, 11, 100].map((n) =>
      ar.formatMessage('selectedCount', { count: n }),
    ),
  ).toEqual(['Z', 'O', 'T', 'F', 'M', 'X']);
  const custom = await make(
    { pluralRules: (n: number) => (n === 7 ? 'one' : 'other') },
    words,
  );
  expect(
    custom.formatMessage('{n, plural, one {lucky} other {plain}}', { n: 7 }),
  ).toBe('lucky');
  expect(
    custom.formatMessage('{n, plural, =0 {none} other {some}}', { n: 0 }),
  ).toBe('none');
});

test('TRAN-A09-F04 counters use the locale number format', async () => {
  const de = await make({ locale: 'de' }, words);
  expect(de.formatMessage('{count}', { count: 12345 })).toBe('12.345');
  const eg = await make({ locale: 'ar-EG' }, words);
  expect(eg.formatMessage('{count}', { count: 123 })).toBe('١٢٣');
  const nu = await make({ locale: 'en', numberingSystem: 'arab' }, words);
  expect(nu.formatMessage('{count}', { count: 45 })).toBe('٤٥');
  const compact = await make({ locale: 'en', compactCounts: true }, words);
  expect(compact.formatMessage('{count}', { count: 12345 })).toBe('12K');
  const opts = await make(
    { locale: 'en', numberFormatOptions: { minimumFractionDigits: 1 } },
    words,
  );
  expect(opts.formatMessage('{count}', { count: 2 })).toBe('2.0');
});

test('TRAN-A09-F05 overrides are partial and locale-scoped ones win', async () => {
  const el = await make(
    {
      locale: 'fr-CA',
      messageOverrides: {
        '*': { moveToTarget: 'GLOBAL' },
        'fr-CA': { moveToTarget: 'LOCAL' },
      },
    },
    words,
  );
  expect(el.resolveMessage('moveToTarget')).toBe('LOCAL');
  expect(el.resolveMessage('empty')).toBe(transferListMessages['empty']);
  el.locale = 'it';
  expect(el.resolveMessage('moveToTarget')).toBe('GLOBAL');
  el.messages = { moveToTarget: 'INSTANCE' };
  expect(el.resolveMessage('moveToTarget')).toBe('INSTANCE');
  await el.updateComplete;
  expect(button(el, 'moveToTarget')?.getAttribute('aria-label')).toBe(
    'INSTANCE',
  );
});

test('TRAN-A09-F06 RTL reverses the layout through logical styles only', async () => {
  const ltr = await make({}, words);
  expect(part(ltr, '.root')?.hasAttribute('dir')).toBe(false);
  const rtl = await make({ dir: 'rtl' }, words);
  expect(part(rtl, '.root')?.getAttribute('dir')).toBe('rtl');
  const bad = css().match(
    /(margin|padding|border|inset)-(left|right)|\b(left|right)\s*:|text-align:\s*(left|right)|float:\s*(left|right)/g,
  );
  expect(bad).toBeNull();
  const holder = document.createElement('div');
  holder.dir = 'rtl';
  const inner = document.createElement('war-transfer-list');
  holder.append(inner);
  document.body.append(holder);
  await inner.updateComplete;
  expect(part(inner, '.root')?.getAttribute('dir')).toBe('rtl');
  inner.inheritDir = false;
  await inner.updateComplete;
  expect(part(inner, '.root')?.hasAttribute('dir')).toBe(false);
  const arabic = await make({ locale: 'ar' }, words);
  expect(part(arabic, '.root')?.getAttribute('dir')).toBe('rtl');
});

test('TRAN-A09-F07 transfer arrows mirror in RTL while names stay the same', async () => {
  const ltr = await make({ showMoveAll: true }, words);
  const rtl = await make({ showMoveAll: true, dir: 'rtl' }, words);
  const icon = (el: WarTransferList, id: string) =>
    button(el, id)?.textContent?.trim();
  expect(icon(ltr, 'moveToTarget')).toBe('›');
  expect(icon(rtl, 'moveToTarget')).toBe('‹');
  expect(icon(rtl, 'moveAllToTarget')).toBe('‹‹');
  for (const id of [
    'moveToTarget',
    'moveToSource',
    'moveAllToTarget',
    'moveAllToSource',
  ])
    expect(button(rtl, id)?.getAttribute('aria-label')).toBe(
      button(ltr, id)?.getAttribute('aria-label'),
    );
  const custom = await make(
    { dir: 'rtl', icons: { moveToTarget: '➜' } },
    words,
  );
  expect(button(custom, 'moveToTarget')?.textContent?.trim()).toBe('➜');
  expect(button(custom, 'moveToTarget')?.getAttribute('data-mirror')).toBe(
    'true',
  );
  custom.mirrorIcons = false;
  await custom.updateComplete;
  expect(button(custom, 'moveToTarget')?.hasAttribute('data-mirror')).toBe(
    false,
  );
});

test('TRAN-A09-F08 arrow keys cross panels by visual direction', async () => {
  const el = await make(
    { dir: 'rtl', defaultValue: ['delete'], selectionMode: 'multiple' },
    words,
  );
  const keyed = vi.fn();
  el.onKeyAction = keyed;
  const r = row(el, 'source', 'read') as HTMLElement;
  r.focus();
  await press(el, r, 'ArrowLeft');
  await el.updateComplete;
  expect(active(el)?.closest('[data-side="target"]')).not.toBeNull();
  expect(keyed).toHaveBeenCalledWith(
    expect.objectContaining({ action: 'focusPanel' }),
  );
  await press(el, row(el, 'target', 'delete'), 'ArrowRight');
  await el.updateComplete;
  expect(active(el)?.closest('[data-side="source"]')).not.toBeNull();
  await press(el, row(el, 'source', 'write'), 'ArrowRight', { ctrlKey: true });
  expect(el.getValue()).toEqual(['delete']);
  await press(el, row(el, 'source', 'write'), 'ArrowLeft', { ctrlKey: true });
  await Promise.resolve();
  expect(el.getValue()).toEqual(['delete', 'write']);
  el.dir = 'ltr';
  el.keyboardMap = { nextPanel: 'ArrowDown' };
  await el.updateComplete;
  await press(el, row(el, 'source', 'read'), 'ArrowDown');
  await el.updateComplete;
  expect(active(el)?.closest('[data-side="target"]')).not.toBeNull();
});

test('TRAN-A09-F09 spacing tokens are logical and the theme hook reflects', async () => {
  const c = css();
  for (const t of [
    '--war-transfer-padding-inline-start',
    '--war-transfer-border-inline-start',
    '--war-transfer-radius-start-start',
  ])
    expect(c).toContain(t);
  expect(c).not.toMatch(/--war-transfer-[a-z-]*(left|right)/);
  expect(c).toMatch(
    /border-inline-start:\s*var\(\s*--war-transfer-border-inline-start/,
  );
  const el = await make({ theme: 'dense' }, words);
  expect(el.getAttribute('theme')).toBe('dense');
});

test('TRAN-A09-F10 sorting uses the locale collation', async () => {
  const el = await make(
    { locale: 'sv', sortBy: 'label' },
    objs('Ö', 'Z', 'Å', 'A'),
  );
  const text = () =>
    all(el, '[data-side="source"] .item .text').map((n) =>
      n.textContent?.trim(),
    );
  expect(text()).toEqual(['A', 'Z', 'Å', 'Ö']);
  const nat = await make(
    { locale: 'en', sortBy: 'label', collatorOptions: { numeric: true } },
    objs('Item 10', 'Item 2'),
  );
  expect(all(nat, '.item .text').map((n) => n.textContent?.trim())).toEqual([
    'Item 2',
    'Item 10',
  ]);
  const cmp = await make(
    {
      sortComparator: (a: { label: string }, b: { label: string }) =>
        b.label.localeCompare(a.label),
    },
    objs('a', 'c', 'b'),
  );
  expect(all(cmp, '.item .text').map((n) => n.textContent?.trim())).toEqual([
    'c',
    'b',
    'a',
  ]);
});

test('TRAN-A09-F11 search honours the locale and the sensitivity', async () => {
  const tr = await make(
    { searchable: true, searchLocale: 'tr' },
    objs('İstanbul', 'Irmak', 'Kars'),
  );
  await search(tr, 'i');
  expect(
    all(tr, '[data-side="source"] .item .text').map((n) =>
      n.textContent?.trim(),
    ),
  ).toEqual(['İstanbul']);
  await search(tr, 'ı');
  expect(
    all(tr, '[data-side="source"] .item .text').map((n) =>
      n.textContent?.trim(),
    ),
  ).toEqual(['Irmak']);
  const fr = await make(
    { searchable: true, searchSensitivity: 'base' },
    objs('Élève', 'Table'),
  );
  await search(fr, 'eleve');
  expect(all(fr, '[data-side="source"] .item .text')).toHaveLength(1);
  const strict = await make(
    { searchable: true, searchSensitivity: 'variant' },
    objs('Élève', 'Table'),
  );
  await search(strict, 'eleve');
  expect(all(strict, '[data-side="source"] .item')).toHaveLength(0);
});

test('TRAN-A09-F12 item text is isolated and its direction detected', async () => {
  expect(transferFirstStrong('123 שלום abc')).toBe('rtl');
  expect(transferFirstStrong('abc שלום')).toBe('ltr');
  expect(transferFirstStrong('123')).toBeUndefined();
  expect(transferStripBidi('a‮b‏c')).toBe('abc');
  const el = await make({ itemDir: 'auto', stripBidiControls: true }, [
    'abc‮def',
    'שלום',
  ]);
  const texts = all(el, '.item .text');
  expect(texts[0]?.getAttribute('dir')).toBe('auto');
  expect(texts[0]?.hasAttribute('data-isolate')).toBe(true);
  expect(texts[0]?.textContent?.trim()).toBe('abcdef');
  expect(css()).toContain('unicode-bidi: isolate');
  el.isolateItemText = false;
  await el.updateComplete;
  expect(all(el, '.item .text')[0]?.hasAttribute('data-isolate')).toBe(false);
});

test('TRAN-A09-F13 each item can carry its own language', async () => {
  const items = [
    { key: 'a', label: 'Bonjour', lang: 'fr' },
    { key: 'b', label: 'Hola', lang: 'es' },
    { key: 'c', label: 'Plain' },
  ];
  const el = await make({}, items);
  const t = all(el, '.item .text');
  expect(t[0]?.getAttribute('lang')).toBe('fr');
  expect(t[2]?.hasAttribute('lang')).toBe(false);
  el.getItemLang = (i) =>
    (i as { key: string }).key === 'a' ? 'de' : undefined;
  await el.updateComplete;
  expect(all(el, '.item .text')[0]?.getAttribute('lang')).toBe('de');
  el.getItemLang = undefined;
  el.itemLang = 'label';
  await el.updateComplete;
  expect(all(el, '.item .text')[1]?.getAttribute('lang')).toBe('Hola');
});

test('TRAN-A09-F14 each transfer speaks one localized announcement', async () => {
  const big = Array.from({ length: 1234 }, (_, i) => `item ${i}`);
  const el = await make({ locale: 'de', announceCounts: false }, big);
  await el.setLocale('de');
  await el.moveAll('toTarget');
  expect(el.getAnnouncementLog()).toHaveLength(1);
  expect(el.getAnnouncementLog()[0]).toMatch(
    /^1\.234 Einträge nach .* verschoben$/,
  );
  el.announcementMessages = { drop: 'Abgelegt: {label}' };
  expect(el.announcementMessages).toBeTruthy();
  el.announcementVerbosity = 'off';
  await el.moveAll('toSource');
  expect(el.getAnnouncementLog()).toHaveLength(1);
  const one = await make({ locale: 'de' }, words);
  await one.loadLocale('de');
  await one.moveKeys(['read'], 'toTarget');
  expect(one.getAnnouncementLog()[0]).toMatch(/^1 Eintrag nach/);
});

test('TRAN-A09-F15 the fallback chain is ordered and misses are reported', async () => {
  expect(transferLocaleChain('de-AT')).toEqual(['de-AT', 'de', 'en']);
  expect(transferLocaleChain('zh-Hant-TW', ['fr'])).toEqual([
    'zh-Hant-TW',
    'zh-Hant',
    'zh',
    'fr',
  ]);
  transferRegisterLocale('xx', { custom: 'from xx' });
  transferRegisterLocale('p1', {
    chain: 'p1',
    onlyP2: undefined as unknown as string,
  });
  transferRegisterLocale('p2', { chain: 'p2', onlyP2: 'p2' });
  const el = await make(
    { locale: 'xx-YY', fallbackLocales: ['p1', 'p2'] },
    words,
  );
  expect(el.resolveMessage('custom')).toBe('from xx');
  expect(el.resolveMessage('chain')).toBe('p1');
  const missing = vi.fn();
  el.onMissingMessage = missing;
  el.resolveMessage('never');
  expect(missing).toHaveBeenCalledWith('never', 'xx-YY');
  expect(el.formatMessage('capacity', { count: 1, max: 2 })).toBe('1 / 2');
  expect(el.getFallbackReport()).toContainEqual({
    key: 'capacity',
    requested: 'xx-YY',
    from: 'en',
  });
  el.showFallbackOverlay = true;
  expect(el.formatMessage('capacity', { count: 1, max: 2 })).toBe('1 / 2 [en]');
});

test('TRAN-A09-F16 packs load on demand and the switch waits for them', async () => {
  expect(transferLocaleLoaded('fr')).toBe(false);
  const el = await make({ locale: 'en' }, words);
  expect(await el.loadLocale('fr')).toBe(true);
  expect(transferLocaleLoaded('fr')).toBe(true);
  let release: (v: Record<string, string>) => void = () => undefined;
  el.localeLoader = () => new Promise((r) => (release = r));
  const switching = el.setLocale('ja');
  await Promise.resolve();
  expect(el.locale).toBe('en');
  release({ sourceTitle: '利用可能' });
  await switching;
  expect(el.locale).toBe('ja');
  expect(part(el, '[data-side="source"] .title')?.textContent).toBe('利用可能');
  const errors = record(el, 'war-localeloaderror');
  el.localeLoader = () => Promise.reject(new Error('offline'));
  await el.setLocale('ko');
  expect(errors[0]?.['locale']).toBe('ko');
  expect(el.locale).toBe('ko');
  WarTransferList.registerLocale('qq', { empty: 'QQ' });
  expect(transferLocaleLoaded('qq')).toBe(true);
});

test('TRAN-A09-F17 pseudo-localization transforms strings and keeps placeholders', async () => {
  const text = transferPseudo(
    'Move {count, plural, one {# item} other {# items}} to {title}',
    0.5,
  );
  expect(text.startsWith('[')).toBe(true);
  expect(text).toContain('{title}');
  expect(text).toContain('#');
  expect(text).toMatch(/one \{#/);
  expect(text.length).toBeGreaterThan(
    'Move {count, plural, one {# item} other {# items}} to {title}'.length,
  );
  const el = await make(
    {
      locale: 'qps-ploc',
      pseudoOptions: { expansion: 0.4, forceRtl: true },
      showMoveAll: true,
    },
    words,
  );
  for (const id of ['moveToTarget', 'moveAllToTarget']) {
    const name = button(el, id)?.getAttribute('aria-label') ?? '';
    expect(name.startsWith('[')).toBe(true);
    expect(name).not.toMatch(/[{}]/);
  }
  expect(part(el, '[data-side="source"] .title')?.textContent).toMatch(
    /^\[.*·+\]$/,
  );
  expect(part(el, '.root')?.getAttribute('dir')).toBe('rtl');
  await el.moveKeys(['read', 'write'], 'toTarget');
  expect(el.getAnnouncementLog()[0]).toContain('2');
});

test('TRAN-A09-F18 long text wraps or ellipsizes without losing the full value', async () => {
  const long = 'Supercalifragilisticexpialidocious_permission_name';
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(300);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(40);
  const el = await make(
    {
      itemOverflow: 'ellipsis',
      labelOverflow: 'ellipsis',
      hyphenate: true,
      minPanelWidth: 180,
    },
    [long],
  );
  const root = part(el, '.root');
  expect(root?.getAttribute('data-overflow')).toBe('ellipsis');
  expect(root?.getAttribute('data-label-overflow')).toBe('ellipsis');
  expect(root?.getAttribute('data-hyphenate')).toBe('true');
  expect(el.style.getPropertyValue('--war-transfer-min-panel-width')).toBe(
    '180px',
  );
  expect(part(el, '.item .text')?.getAttribute('title')).toBe(long);
  expect(css()).toContain(
    'min-inline-size: var(--war-transfer-min-panel-width',
  );
  el.itemOverflow = 'wrap';
  await el.updateComplete;
  expect(part(el, '.root')?.getAttribute('data-overflow')).toBe('wrap');
});

test('TRAN-A09-F19 selection summaries use the locale list format', async () => {
  const sel = { source: ['read', 'write', 'delete'] };
  const en = await make(
    {
      showSelectionSummary: true,
      summaryMaxItems: 2,
      defaultSelectedKeys: sel,
    },
    words,
  );
  expect(part(en, '[data-side="source"] .summary')?.textContent).toBe(
    'read, write, and 1 more',
  );
  const all3 = await make(
    {
      showSelectionSummary: true,
      summaryMaxItems: 5,
      defaultSelectedKeys: sel,
    },
    words,
  );
  expect(part(all3, '.summary')?.textContent).toBe('read, write, and delete');
  const ja = await make(
    {
      showSelectionSummary: true,
      locale: 'ja',
      summaryMaxItems: 5,
      defaultSelectedKeys: sel,
    },
    words,
  );
  expect(part(ja, '.summary')?.textContent).toContain('、');
  const es = await make(
    {
      showSelectionSummary: true,
      locale: 'es',
      summaryMaxItems: 5,
      defaultSelectedKeys: sel,
      listFormatOptions: { type: 'disjunction' },
    },
    words,
  );
  expect(part(es, '.summary')?.textContent).toContain(' o ');
  const none = await make({ showSelectionSummary: true }, words);
  expect(part(none, '.summary')).toBeNull();
});

test('TRAN-A09-F20 mixed-direction panels keep drop positions logical', async () => {
  const el = await make(
    {
      panelDir: { source: 'rtl', target: 'ltr' },
      dropIndicatorPosition: 'inline-start',
      defaultValue: ['read', 'write'],
    },
    words,
  );
  expect(part(el, '[data-side="source"]')?.getAttribute('dir')).toBe('rtl');
  expect(part(el, '[data-side="target"]')?.getAttribute('dir')).toBe('ltr');
  expect(part(el, '.root')?.getAttribute('data-drop-position')).toBe(
    'inline-start',
  );
  expect(css()).toContain(
    "[data-drop-position='inline-start'] .item[data-drop]",
  );
  expect(css()).toContain('border-inline-start: 3px solid');
  const run = async (dir: 'ltr' | 'rtl') => {
    const c = await make(
      { dir, dragDrop: true, defaultValue: ['read', 'write'] },
      words,
    );
    const drops = record(c, 'war-reorder');
    await c.moveItems({ ids: ['delete'], to: 'target', index: 1 });
    c.setSelection('target', ['write']);
    c.moveUp('target');
    return {
      value: c.getValue(),
      drops: drops.map((d) => [d['fromIndex'], d['toIndex']]),
    };
  };
  expect(await run('rtl')).toEqual(await run('ltr'));
});
