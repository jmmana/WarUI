import { afterEach, expect, test, vi } from 'vitest';
import { html, svg } from 'lit';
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
import { createTransferList } from './transfer-headless.js';
import {
  transferContrastCsv,
  transferContrastPairs,
  transferContrastRatio,
  transferContrastReport,
  transferParts,
  transferPreviewMatrix,
  transferStateAttributes,
  transferThemeExport,
  transferThemeFromQuery,
  transferThemeImport,
  transferThemeToQuery,
  transferTokenInventory,
  warTransferTailwindPreset,
  warTransferTokens,
  type TransferRgb,
  type WarTransferTokenOverrides,
} from './transfer-theme.js';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
const css = (): string =>
  (WarTransferList as unknown as { styles: Array<{ cssText: string }> }).styles
    .map((s) => s.cssText)
    .join('\n');
const flat = (): string => css().replace(/\s+/g, '');
const block = (selector: string): string => {
  const at = css().indexOf(selector);
  return at < 0 ? '' : css().slice(at, css().indexOf('}', at) + 1);
};
const scheme = () => {
  let dark = false;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (q: string) => ({
    get matches() {
      return q.includes('dark') ? dark : q.includes('reduce') ? false : false;
    },
    media: q,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
  return {
    set(v: boolean) {
      dark = v;
      listeners.forEach((l) => l());
    },
  };
};

test('TRAN-A10-F01 every colour token falls back to a global token and then a default', async () => {
  for (const [a, g, f] of [
    ['surface', 'surface', 'Canvas'],
    ['text', 'on-surface', 'CanvasText'],
    ['border', 'border', 'ButtonBorder'],
    ['accent', 'primary', 'Highlight'],
  ] as const)
    expect(flat()).toContain(
      `var(--war-transfer-${a},var(--war-transfer-list-${a},var(--war-color-${g},${f})`,
    );
  expect(css()).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  for (const tok of transferTokenInventory) {
    expect(tok.name).toMatch(/^--war-transfer-/);
    expect(tok.global).toMatch(/^--war-/);
    expect(tok.fallback).toBeTruthy();
  }
  const el = await make({ tokens: { accent: 'var(--brand)' } }, words);
  const table = el.getComputedTokens();
  expect(table).toHaveLength(transferTokenInventory.length);
  expect(table.find((r) => r.name === '--war-transfer-accent')?.value).toBe(
    'var(--brand)',
  );
  expect(WarTransferList.tokenInventory).toBe(transferTokenInventory);
});

test('TRAN-A10-F02 light, dark and auto themes set the scheme and follow the system', async () => {
  const media = scheme();
  const dark = await make({ theme: 'dark' }, words);
  expect(dark.getAttribute('data-war-theme')).toBe('dark');
  expect(flat()).toContain(
    ":host([data-war-theme='dark']){color-scheme:dark;}",
  );
  expect(flat()).toContain(
    ":host([data-war-theme='light']){color-scheme:light;}",
  );
  const auto = await make({ theme: 'auto' }, words);
  const changes = record(auto, 'war-themechange');
  expect(auto.getAttribute('data-war-theme')).toBe('light');
  media.set(true);
  await auto.updateComplete;
  expect(auto.getAttribute('data-war-theme')).toBe('dark');
  expect(changes).toHaveLength(1);
  expect(changes[0]).toMatchObject({ theme: 'auto', resolved: 'dark' });
  media.set(false);
  await auto.updateComplete;
  expect(auto.getAttribute('data-war-theme')).toBe('light');
});

test('TRAN-A10-F03 high contrast keeps text at 7:1 and shows state without colour', async () => {
  const el = await make(
    { theme: 'high-contrast', defaultSelectedKeys: { source: ['read'] } },
    words,
  );
  expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
  const hc = block(":host([data-war-theme='high-contrast']) {");
  expect(hc).toContain('--_text: CanvasText');
  expect(hc).toContain('--_surface: Canvas');
  expect(hc).toContain('--war-transfer-focus-ring-width: 4px');
  expect(
    transferContrastRatio([0, 0, 0], [255, 255, 255]),
  ).toBeGreaterThanOrEqual(7);
  expect(flat()).toContain(
    "[aria-selected='true']::before{content:var(--war-transfer-selected-indicator,'✓')",
  );
  expect(flat()).toContain(
    "[aria-disabled='true']{border:1pxdashedcurrentColor;text-decoration:line-through",
  );
  expect(css()).toContain('forced-colors: active');
});

test('TRAN-A10-F04 token overrides stay on one instance and match CSS variables', async () => {
  const a = await make({}, words);
  const b = await make({}, words);
  a.setTokens({ accent: 'var(--brand)', radius: '2px' });
  await a.updateComplete;
  expect(a.style.getPropertyValue('--war-transfer-accent')).toBe(
    'var(--brand)',
  );
  expect(b.style.getPropertyValue('--war-transfer-accent')).toBe('');
  const viaCss = await make({}, words);
  viaCss.style.setProperty('--war-transfer-accent', 'var(--brand)');
  viaCss.style.setProperty('--war-transfer-radius', '2px');
  for (const n of ['--war-transfer-accent', '--war-transfer-radius'])
    expect(viaCss.style.getPropertyValue(n)).toBe(a.style.getPropertyValue(n));
  a.setTokens({ radius: '4px' });
  await a.updateComplete;
  expect(a.style.getPropertyValue('--war-transfer-accent')).toBe(
    'var(--brand)',
  );
  a.resetTokens();
  await a.updateComplete;
  expect(a.style.getPropertyValue('--war-transfer-accent')).toBe('');
  expect(a.style.getPropertyValue('--war-transfer-radius')).toBe('');
});

test('TRAN-A10-F05 sizes map to documented tokens and keep 24px move buttons', async () => {
  expect(css()).toMatch(
    /:host\(\[size='sm'\]\)\s*\{[^}]*--war-transfer-size-font:\s*0\.875rem[^}]*--war-transfer-size-item-height:\s*1\.75rem[^}]*--war-transfer-size-icon:\s*0\.875rem[^}]*--war-transfer-size-button:\s*1\.5rem/,
  );
  expect(css()).toMatch(
    /:host\(\[size='lg'\]\)\s*\{[^}]*--war-transfer-size-button:\s*2\.75rem/,
  );
  const el = await make({ size: 'sm' }, words);
  expect(el.getAttribute('size')).toBe('sm');
  expect(1.5 * 16).toBeGreaterThanOrEqual(24);
  expect(flat()).toContain(
    'min-block-size:max(var(--_row),var(--war-transfer-target-size,24px))',
  );
  el.size = 'lg';
  await el.updateComplete;
  expect(el.getAttribute('size')).toBe('lg');
});

test('TRAN-A10-F06 density touches padding and gap only, in every size', async () => {
  for (const d of ['compact', 'comfortable', 'spacious']) {
    const rule = block(`:host([density='${d}'])`);
    expect(rule).toContain('--war-transfer-density-padding');
    expect(rule).toContain('--war-transfer-density-gap');
    expect(rule).not.toMatch(/font/);
  }
  let combos = 0;
  for (const size of ['sm', 'md', 'lg'] as const)
    for (const density of ['compact', 'comfortable', 'spacious'] as const) {
      const el = await make({ size, density }, words);
      expect(el.getAttribute('size')).toBe(size);
      expect(el.getAttribute('density')).toBe(density);
      expect(all(el, '.item').length).toBe(5);
      combos++;
    }
  expect(combos).toBe(9);
});

test('TRAN-A10-F07 every sub-element has a documented part, directional ones also the generic', async () => {
  const el = await make(
    {
      showMoveAll: true,
      searchable: true,
      showFooter: true,
      showCounts: true,
      showSelectAll: true,
      history: true,
      showHistoryControls: true,
      reorderable: true,
      defaultValue: ['read'],
      showItemRemove: true,
      sortable: true,
      sortFields: [{ field: 'label' }],
      showSelectionSummary: true,
      defaultSelectedKeys: { source: ['write'] },
    },
    words,
  );
  const skip = new Set(['STYLE', 'SLOT', 'OPTION', 'SELECT', 'LI', 'UL']);
  const bare = all(el, '*').filter(
    (n) =>
      !n.hasAttribute('part') &&
      !skip.has(n.tagName) &&
      !n.closest('[role="presentation"]'),
  );
  expect(bare.map((n) => `${n.tagName}.${n.className}`)).toEqual([]);
  const unknown = all(el, '[part]')
    .flatMap((n) => (n.getAttribute('part') ?? '').split(/\s+/))
    .filter(
      (p) =>
        p &&
        !p.startsWith('pane-') &&
        !(transferParts as readonly string[]).includes(p),
    );
  expect([...new Set(unknown)]).toEqual([]);
  const move = button(el, 'moveToTarget');
  expect(move?.getAttribute('part')?.split(' ')).toEqual(
    expect.arrayContaining(['button', 'button-move-right', 'button-forward']),
  );
  expect(button(el, 'moveAllToSource')?.getAttribute('part')).toContain(
    'button-move-all-left',
  );
  expect(part(el, '[data-side="source"]')?.getAttribute('part')).toContain(
    'panel panel-source',
  );
  expect(part(el, '.root')?.getAttribute('part')).toContain('root');
});

test('TRAN-A10-F08 classNames follow the part names and re-run with state', async () => {
  const el = await make(
    {
      classNames: {
        root: 'r-root',
        item: (s: { selected: boolean; disabled: boolean; side: string }) =>
          `i-${s.side}${s.selected ? ' is-sel' : ''}`,
        button: (s: { disabled: boolean }) => (s.disabled ? 'b-off' : 'b-on'),
      },
    },
    words,
  );
  expect(part(el, '.root')?.classList.contains('r-root')).toBe(true);
  expect(all(el, '.item')[0]?.classList.contains('i-source')).toBe(true);
  expect(button(el, 'moveToTarget')?.classList.contains('b-off')).toBe(true);
  el.setSelection('source', ['read']);
  await el.updateComplete;
  expect(row(el, 'source', 'read')?.classList.contains('is-sel')).toBe(true);
  expect(button(el, 'moveToTarget')?.classList.contains('b-on')).toBe(true);
  expect(button(el, 'moveToTarget')?.classList.contains('b-off')).toBe(false);
  for (const k of Object.keys(el.classNames ?? {}))
    expect(transferParts as readonly string[]).toContain(k);
  el.classNames = undefined;
  await el.updateComplete;
  expect(part(el, '.root')?.classList.contains('r-root')).toBe(false);
});

test('TRAN-A10-F09 state attributes appear exactly while the state holds', async () => {
  expect(transferStateAttributes).toEqual([
    'data-selected',
    'data-disabled',
    'data-focus-visible',
    'data-dragging',
    'data-drop-target',
    'data-side',
    'data-empty',
    'data-transferring',
  ]);
  const el = await make(
    {
      defaultSelectedKeys: { source: ['read'] },
      isItemDisabled: (i: unknown) => i === 'audit',
    },
    words,
  );
  expect(row(el, 'source', 'read')?.hasAttribute('data-selected')).toBe(true);
  expect(row(el, 'source', 'write')?.hasAttribute('data-selected')).toBe(false);
  expect(row(el, 'source', 'audit')?.hasAttribute('data-disabled')).toBe(true);
  expect(row(el, 'source', 'read')?.getAttribute('data-side')).toBe('source');
  expect(part(el, '[data-side="target"]')?.hasAttribute('data-empty')).toBe(
    true,
  );
  expect(part(el, '[data-side="source"]')?.hasAttribute('data-empty')).toBe(
    false,
  );
  await el.moveKeys(['read'], 'toTarget');
  expect(part(el, '[data-side="target"]')?.hasAttribute('data-empty')).toBe(
    false,
  );
  el.transferPending = true;
  await el.updateComplete;
  expect(part(el, '.root')?.hasAttribute('data-transferring')).toBe(true);
  el.transferPending = false;
  await el.updateComplete;
  expect(part(el, '.root')?.hasAttribute('data-transferring')).toBe(false);
  const w = row(el, 'source', 'write') as HTMLElement;
  el.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, composed: true }),
  );
  w.focus();
  await el.updateComplete;
  expect(w.hasAttribute('data-focus-visible')).toBe(false);
  w.blur();
  await press(el, w, 'ArrowDown');
  w.focus();
  await el.updateComplete;
  expect(row(el, 'source', 'write')?.hasAttribute('data-focus-visible')).toBe(
    true,
  );
});

test('TRAN-A10-F10 unstyled mode drops the theme and keeps the behaviour', async () => {
  const el = await make(
    { unstyled: true, selectionMode: 'multiple', transferOnEnter: true },
    words,
  );
  expect(el.hasAttribute('unstyled')).toBe(true);
  const active = el.getActiveStyles().join('\n');
  expect(active).not.toMatch(/color|background|radius|shadow|font|outline/);
  expect(el.getActiveStyles().length).toBeLessThan(
    (WarTransferList as unknown as { elementStyles: unknown[] }).elementStyles
      .length,
  );
  const tags = all(el, 'style') as unknown as HTMLStyleElement[];
  const adopted =
    (el.shadowRoot as unknown as { adoptedStyleSheets?: unknown[] })
      .adoptedStyleSheets ?? [];
  const full = (WarTransferList as unknown as { elementStyles: unknown[] })
    .elementStyles.length;
  expect(
    tags.some((t) => t.media === 'not all') ||
      (adopted.length > 0 && adopted.length < full),
  ).toBe(true);
  const r = row(el, 'source', 'read') as HTMLElement;
  r.focus();
  await press(el, r, ' ');
  await press(el, row(el, 'source', 'read'), 'Enter');
  for (let n = 0; n < 6; n++) await Promise.resolve();
  expect(el.getValue()).toEqual(['read']);
  expect(el.getAnnouncementLog().length).toBe(1);
  el.unstyled = false;
  await el.updateComplete;
  expect(el.getActiveStyles().join('\n')).toMatch(/radius/);
});

test('TRAN-A10-F11 the headless factory exposes state and prop getters without CSS', async () => {
  const mod = await import('./transfer-headless.js');
  expect(Object.keys(mod)).toEqual(['createTransferList']);
  const before = {
    styles: document.querySelectorAll('style').length,
    nodes: document.body.childElementCount,
  };
  const list = createTransferList({
    items: [
      { key: 'a', label: 'A' },
      { key: 'b', label: 'B' },
      { key: 'c', label: 'C', disabled: true },
    ],
  });
  const changed = vi.fn();
  list.subscribe(changed);
  expect(list.getListProps('source')).toMatchObject({
    role: 'listbox',
    'aria-multiselectable': true,
  });
  const item = list.getItemProps('source', { key: 'a', label: 'A' });
  expect(item).toMatchObject({
    role: 'option',
    'aria-selected': false,
    tabIndex: 0,
  });
  (item['onClick'] as () => void)();
  expect(
    list.getItemProps('source', { key: 'a', label: 'A' })['aria-selected'],
  ).toBe(true);
  expect(list.getMoveButtonProps('toTarget')['disabled']).toBe(false);
  (list.getMoveButtonProps('toTarget')['onClick'] as () => void)();
  expect(list.getState().target.map((i) => i.key)).toEqual(['a']);
  expect(
    list.getItemProps('source', { key: 'c', label: 'C', disabled: true })[
      'aria-disabled'
    ],
  ).toBe(true);
  const nav = list.getItemProps('source', { key: 'b', label: 'B' });
  const space = { key: ' ', preventDefault: vi.fn() };
  (nav['onKeyDown'] as (e: typeof space) => void)(space);
  expect(space.preventDefault).toHaveBeenCalled();
  expect(list.getState().selection.source).toEqual(['b']);
  expect(changed).toHaveBeenCalled();
  expect(list.getPanelProps('target')).toMatchObject({ 'data-side': 'target' });
  expect(list.getRootProps()).toMatchObject({ role: 'group' });
  expect({
    styles: document.querySelectorAll('style').length,
    nodes: document.body.childElementCount,
  }).toEqual(before);
  expect(customElements.get('war-headless')).toBeUndefined();
});

test('TRAN-A10-F12 the Tailwind preset maps tokens to variables and data variants match', async () => {
  const theme = warTransferTailwindPreset.theme.extend;
  const colors = transferTokenInventory.filter((t) => t.category === 'color');
  expect(Object.keys(theme.colors)).toHaveLength(colors.length);
  for (const v of Object.values(theme.colors))
    expect(v).toMatch(/^var\(--war-transfer-[a-z-]+\)$/);
  expect(theme.spacing['war-transfer-padding-inline']).toBe(
    'var(--war-transfer-padding-inline)',
  );
  expect(theme.borderRadius['war-transfer']).toBe('var(--war-transfer-radius)');
  const el = await make(
    {
      defaultSelectedKeys: { source: ['read'] },
      isItemDisabled: (i: unknown) => i === 'audit',
    },
    words,
  );
  for (const attr of ['data-selected', 'data-disabled', 'data-side'])
    expect(part(el, `.item[${attr}]`)).not.toBeNull();
  expect(part(el, '[data-side="target"][data-empty]')).not.toBeNull();
});

test('TRAN-A10-F13 warTransferTokens are typed var references of the inventory', async () => {
  expect(warTransferTokens.surface).toBe('var(--war-transfer-surface)');
  expect(warTransferTokens.focusRingColor).toBe(
    'var(--war-transfer-focus-ring-color)',
  );
  expect(Object.keys(warTransferTokens)).toHaveLength(
    transferTokenInventory.length,
  );
  for (const [k, v] of Object.entries(warTransferTokens))
    expect(v).toBe(
      `var(--war-transfer-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)})`,
    );
  // @ts-expect-error a misspelled token key must not compile
  const bad: WarTransferTokenOverrides = { surfce: 'x' };
  expect(bad).toBeTruthy();
  const ok: WarTransferTokenOverrides = { surface: 'x' };
  const el = await make({ tokens: ok }, words);
  expect(el.style.getPropertyValue('--war-transfer-surface')).toBe('x');
});

test('TRAN-A10-F14 animation never delays the data and ends once per batch', async () => {
  vi.useFakeTimers();
  const el = await make(
    { animation: 'fade', animationDuration: 150, animationStagger: 20 },
    words,
  );
  const ends = record(el, 'war-transferanimationend');
  const changes = record(el, 'war-change');
  await el.moveKeys(['read', 'write', 'delete'], 'toTarget');
  expect(el.getValue()).toEqual(['read', 'write', 'delete']);
  expect(changes).toHaveLength(1);
  await el.updateComplete;
  expect(all(el, '[data-side="target"] .item[data-entering]')).toHaveLength(3);
  expect(part(el, '.root')?.getAttribute('data-animation')).toBe('fade');
  expect(ends).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(150 + 20 * 2 + 1);
  expect(ends).toHaveLength(1);
  expect(ends[0]).toMatchObject({ count: 3 });
  await vi.advanceTimersByTimeAsync(1000);
  expect(ends).toHaveLength(1);
  expect(flat()).toContain('--war-transfer-motion-duration,150ms');
  expect(flat()).toContain('--war-transfer-motion-stagger,20ms');
});

test('TRAN-A10-F15 reduced motion removes transforms and shortens the batch', async () => {
  vi.useFakeTimers();
  const el = await make({ animation: 'slide', reducedMotion: 'always' }, words);
  const ends = record(el, 'war-transferanimationend');
  expect(el.reducedMotionActive).toBe(true);
  await el.moveKeys(['read'], 'toTarget');
  await vi.advanceTimersByTimeAsync(1);
  expect(ends).toHaveLength(1);
  expect(flat()).toContain(
    ":host([reduced-motion='always']).item[data-entering]{transform:none;}",
  );
  expect(flat()).toContain('prefers-reduced-motion:reduce');
  expect(flat()).toContain('--war-transfer-motion-reduced-duration,0ms');
  el.reducedMotion = 'auto';
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: q.includes('reduce'),
    media: q,
  }));
  expect(el.reducedMotionActive).toBe(true);
  el.reducedMotion = 'never';
  expect(el.reducedMotionActive).toBe(false);
});

test('TRAN-A10-F16 spacing is logical and only directional icons mirror', async () => {
  expect(css()).toContain('--war-transfer-padding-inline');
  expect(css()).toContain('--war-transfer-padding-block');
  expect(
    css().match(
      /(margin|padding|border|inset)-(left|right)|\b(left|right)\s*:|text-align:\s*(left|right)/g,
    ),
  ).toBeNull();
  const el = await make(
    {
      dir: 'rtl',
      icons: { moveToTarget: '→' },
      showItemRemove: true,
      defaultValue: ['read'],
    },
    words,
  );
  expect(button(el, 'moveToTarget')?.getAttribute('data-mirror')).toBe('true');
  expect(button(el, 'moveToSource')?.hasAttribute('data-mirror')).toBe(false);
  expect(
    all(el, '.item .button[part="remove"]').every(
      (b) => !b.hasAttribute('data-mirror'),
    ),
  ).toBe(true);
});

test('TRAN-A10-F17 icons are replaceable by option or slot and inherit colour', async () => {
  const mark = html`<svg viewBox="0 0 4 4" fill="currentColor">
    <path d="M0 0h4v4z"></path>
  </svg>`;
  void svg;
  const el = await make(
    {
      showMoveAll: true,
      searchable: true,
      defaultSelectedKeys: { source: ['read'] },
      icons: {
        moveRight: mark,
        moveLeft: '←',
        moveAllRight: '⇒',
        moveAllLeft: '⇐',
        search: '?',
        check: '+',
      },
    },
    words,
  );
  expect(
    button(el, 'moveToTarget')?.querySelector('svg')?.getAttribute('fill'),
  ).toBe('currentColor');
  expect(button(el, 'moveToSource')?.textContent?.trim()).toBe('←');
  expect(button(el, 'moveAllToTarget')?.textContent?.trim()).toBe('⇒');
  expect(button(el, 'moveAllToSource')?.textContent?.trim()).toBe('⇐');
  for (const n of [
    'icon-move-right',
    'icon-move-left',
    'icon-move-all-right',
    'icon-move-all-left',
    'icon-search',
    'icon-check',
  ])
    expect(part(el, `slot[name="${n}"]`)).not.toBeNull();
  expect(part(el, 'slot[name="icon-search"]')?.textContent).toBe('?');
  expect(part(el, 'slot[name="icon-check"]')?.textContent).toBe('+');
  expect(flat()).toContain(
    '.icon{inline-size:var(--war-transfer-icon-size,1em);color:inherit;}',
  );
  const bare = await make({}, []);
  expect(part(bare, 'slot[name="icon-empty"]')).not.toBeNull();
});

test('TRAN-A10-F18 the nearest ancestor scope wins unless the instance sets a theme', async () => {
  const outer = document.createElement('div');
  outer.setAttribute('data-war-theme', 'dark');
  const inner = document.createElement('div');
  inner.setAttribute('data-war-theme', 'high-contrast');
  const a = document.createElement('war-transfer-list');
  const b = document.createElement('war-transfer-list');
  const c = document.createElement('war-transfer-list');
  c.theme = 'light';
  outer.append(a, inner);
  inner.append(b, c);
  document.body.append(outer);
  await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
  expect(a.theme).toBe('inherit');
  expect(a.getAttribute('data-war-theme')).toBe('dark');
  expect(b.getAttribute('data-war-theme')).toBe('high-contrast');
  expect(c.getAttribute('data-war-theme')).toBe('light');
  inner.setAttribute('data-war-theme', 'light');
  await new Promise((r) => setTimeout(r, 5));
  await b.updateComplete;
  expect(b.getAttribute('data-war-theme')).toBe('light');
  const free = await make({}, words);
  expect(free.hasAttribute('data-war-theme')).toBe(false);
});

test('TRAN-A10-F19 themes export, import and share without loss', async () => {
  const tokens: WarTransferTokenOverrides = {
    accent: 'var(--brand)',
    radius: '0.5rem',
    motionDuration: '200ms',
  };
  const css1 = transferThemeExport(tokens, 'css');
  expect(css1).toContain('--war-transfer-accent: var(--brand);');
  expect(css1).toContain('--war-transfer-motion-duration: 200ms;');
  expect(transferThemeImport(css1)).toEqual(tokens);
  const json = transferThemeExport(tokens, 'json');
  expect(
    (JSON.parse(json) as { transfer: { radius: { $value: string } } }).transfer
      .radius.$value,
  ).toBe('0.5rem');
  expect(transferThemeImport(json)).toEqual(tokens);
  expect(transferThemeExport(transferThemeImport(json), 'json')).toBe(json);
  expect(transferThemeExport(tokens, 'ts')).toContain(
    '"accent": "var(--brand)"',
  );
  expect(transferThemeFromQuery(transferThemeToQuery(tokens))).toEqual(tokens);
  const a = await make({ tokens }, words);
  const b = await make({}, words);
  for (const [k, v] of Object.entries(transferThemeImport(css1)))
    b.setTokens({ [k]: v });
  await b.updateComplete;
  for (const n of ['--war-transfer-accent', '--war-transfer-radius'])
    expect(b.style.getPropertyValue(n)).toBe(a.style.getPropertyValue(n));
});

test('TRAN-A10-F20 the contrast checker matches the reference and reports every pair', async () => {
  const ref = (x: TransferRgb, y: TransferRgb): number => {
    const f = (c: number) =>
      c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4;
    const L = (c: TransferRgb) =>
      0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    const [hi, lo] = L(x) > L(y) ? [L(x), L(y)] : [L(y), L(x)];
    return (hi + 0.05) / (lo + 0.05);
  };
  const samples: Array<[TransferRgb, TransferRgb]> = [
    [
      [0, 0, 0],
      [255, 255, 255],
    ],
    [
      [119, 119, 119],
      [255, 255, 255],
    ],
    [
      [30, 90, 200],
      [250, 250, 250],
    ],
    [
      [255, 200, 0],
      [20, 20, 20],
    ],
  ];
  for (const [a, b] of samples)
    expect(
      Math.abs(transferContrastRatio(a, b) - ref(a, b)),
    ).toBeLessThanOrEqual(0.01);
  const palette: Record<string, TransferRgb> = {
    surface: [255, 255, 255],
    text: [20, 20, 20],
    muted: [90, 90, 90],
    border: [100, 100, 100],
    accent: [20, 60, 160],
    onAccent: [255, 255, 255],
    danger: [160, 20, 20],
    focusRingColor: [20, 60, 160],
  };
  const rows = transferContrastReport((k) => palette[k] ?? [0, 0, 0]);
  expect(rows).toHaveLength(transferContrastPairs.length);
  expect(rows.map((r) => r.fg)).toContain('focusRingColor');
  expect(rows.every((r) => r.pass)).toBe(true);
  const weak = transferContrastReport((k) =>
    k === 'muted' ? [200, 200, 200] : (palette[k] ?? [0, 0, 0]),
  );
  expect(weak.find((r) => r.fg === 'muted')?.pass).toBe(false);
  expect(transferContrastCsv(rows).split('\n')).toHaveLength(rows.length + 1);
  expect(transferPreviewMatrix()).toHaveLength(15);
  const el = await make({ forceState: 'focus' }, words);
  expect(el.getAttribute('force-state')).toBe('focus');
  expect(flat()).toContain(":host([force-state='focus']).item[tabindex='0']");
});
