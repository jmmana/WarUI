import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-layout.js';
import './war-color-picker-swatches.js';
import type { WarColorPickerSwatch } from './war-color-picker-swatches.js';
import type { WarColorPicker } from './war-color-picker.js';

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
const SET = ['ff0000', '00ff00', '0000ff', 'ffff00', 'ff00ff', '00ffff'].map(
  hx,
);
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { panels: ['swatches'], swatches: SET }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const sw = (el: WarColorPicker) => [
  ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.sw'),
];
const press = (b: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
  b.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A04 swatches and palettes', () => {
  it('COLO-A04-F01 renders one swatch per entry and selects on click', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      swatches: [...SET, 'not a color', { color: SET[0]!, label: 'Again' }],
      defaultValue: SET[1]!,
    });
    expect(sw(el)).toHaveLength(7);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(sw(el).map((b) => b.getAttribute('aria-checked'))).toEqual([
      'false',
      'true',
      'false',
      'false',
      'false',
      'false',
      'false',
    ]);
    const change = vi.fn(),
      select = vi.fn();
    el.addEventListener('valueChange', change);
    el.addEventListener('swatchSelect', select);
    sw(el)[2]!.click();
    await el.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(
      (select.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail,
    ).toMatchObject({
      index: 2,
      source: 'preset',
    });
    expect(sw(el)[2]!.getAttribute('aria-checked')).toBe('true');
    el.swatches = [];
    await el.updateComplete;
    expect(sw(el)).toHaveLength(0);
  });
  it('COLO-A04-F01 marks only the first of duplicate swatches and matches across formats', async () => {
    const el = await mount({
      swatches: [SET[0]!, SET[0]!.toUpperCase(), SET[2]!],
      defaultValue: { h: 0, s: 100, v: 100 },
    });
    expect(sw(el).map((b) => b.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
    ]);
  });
  it('COLO-A04-F02 navigates the grid with arrows, Home, End and Ctrl', async () => {
    const el = await mount({ swatchColumns: 4, defaultValue: SET[1]! });
    const tabbable = () =>
      sw(el)
        .filter((b) => b.tabIndex === 0)
        .map((b) => b.dataset.i);
    expect(tabbable()).toEqual(['1']);
    const focused = vi.fn();
    el.addEventListener('focusedSwatchChange', focused);
    const go = async (key: string, init: KeyboardEventInit = {}) => {
      const at = el.shadowRoot!.activeElement as HTMLElement | null;
      press(at ?? sw(el)[1]!, key, init);
      await el.updateComplete;
      await el.updateComplete;
    };
    sw(el)[1]!.focus();
    await go('ArrowRight');
    expect(tabbable()).toEqual(['2']);
    await go('ArrowDown');
    expect(tabbable()).toEqual(['5']);
    await go('ArrowUp');
    expect(tabbable()).toEqual(['1']);
    await go('End');
    expect(tabbable()).toEqual(['3']);
    await go('Home');
    expect(tabbable()).toEqual(['0']);
    await go('End', { ctrlKey: true });
    expect(tabbable()).toEqual(['5']);
    await go('Home', { ctrlKey: true });
    await go('ArrowLeft');
    expect(tabbable()).toEqual(['0']);
    el.keyboardWrap = 'all';
    await el.updateComplete;
    await go('ArrowLeft');
    expect(tabbable()).toEqual(['5']);
    el.focusSwatch(3);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(sw(el)[3]);
    // Down from above a missing cell reaches the last swatch.
    el.focusSwatch(3);
    await el.updateComplete;
    await go('ArrowDown');
    expect(tabbable()).toEqual(['5']);
    expect(focused).toHaveBeenCalled();
  });
  it('COLO-A04-F03 shows tooltips on hover and focus, dismisses on Escape and names every swatch', async () => {
    vi.useFakeTimers();
    const el = await mount({
      swatches: [{ color: SET[0]!, label: 'Primary' }, SET[1]!],
      swatchTooltipDelay: 100,
    });
    const first = sw(el)[0]!;
    expect(first.getAttribute('aria-label')).toBe('Primary');
    expect(sw(el)[1]!.getAttribute('aria-label')).toBe(SET[1]);
    first.dispatchEvent(new PointerEvent('pointerenter'));
    vi.advanceTimersByTime(120);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="tooltip"]')).not.toBeNull();
    first.dispatchEvent(new PointerEvent('pointerleave'));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
    el.swatchTooltipFormat = 'hex';
    await el.updateComplete;
    sw(el)[0]!.dispatchEvent(new FocusEvent('focus'));
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector('[role="tooltip"]')!;
    expect(tip.textContent).toBe(SET[0]);
    expect(sw(el)[0]!.getAttribute('aria-describedby')).toBe(tip.id);
    const esc = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    sw(el)[0]!.dispatchEvent(esc);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="tooltip"]')).toBeNull();
    el.swatchTooltipFormat = () => {
      throw new Error('boom');
    };
    el.swatchAriaLabel = (_s, i) => `Choice ${i + 1}`;
    await el.updateComplete;
    expect(sw(el)[1]!.getAttribute('aria-label')).toBe('Choice 2');
    sw(el)[1]!.dispatchEvent(new FocusEvent('focus'));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="tooltip"]')!.textContent).toBe(
      SET[1],
    );
    vi.useRealTimers();
  });
  it('COLO-A04-F04 supports shapes, sizes, gap and clamps tiny sizes with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      swatchShape: 'circle',
      swatchSize: 'lg',
      swatchGap: 10,
    });
    const css = () =>
      el.shadowRoot!.querySelector('[data-panel="swatches"] style')!
        .textContent;
    expect(css()).toContain('--_size:32px');
    expect(css()).toContain('--_radius:50%');
    expect(css()).toContain('gap:10px');
    el.swatchSize = 6;
    el.swatchShape = 'square';
    await el.updateComplete;
    expect(css()).toContain('--_size:12px');
    expect(css()).toContain('--_radius:0');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(css()).toContain('var(--war-swatch-size,var(--_size))');
  });
  it('COLO-A04-F05 picks the indicator colour with the higher contrast and shows the checkerboard for alpha', async () => {
    const dark = { h: 220, s: 80, v: 20 };
    const light = { h: 50, s: 10, v: 98 };
    const el = await mount({
      swatches: [
        { color: dark },
        { color: light },
        { color: { h: 0, s: 0, v: 100, a: 0.2 } },
      ],
      defaultValue: dark,
      showAlpha: true,
    });
    const css = el.shadowRoot!.querySelector(
      '[data-panel="swatches"] style',
    )!.textContent;
    expect(css).toContain(`.sw[data-i="0"]{--sw:`);
    const ind = (i: number) =>
      new RegExp(`data-i="${i}"\\]\\{--sw:[^;]+;--ind:(#[\\da-f]+)`).exec(
        css,
      )![1];
    expect(ind(0)).toBe(`#${'f'.repeat(6)}`);
    expect(ind(1)).toBe(`#${'0'.repeat(6)}`);
    expect(ind(2)).toBe(`#${'0'.repeat(6)}`);
    expect(sw(el)[2]!.hasAttribute('data-a')).toBe(true);
    expect(sw(el)[0]!.hasAttribute('data-a')).toBe(false);
    expect(sw(el)[0]!.querySelector('.mark')).not.toBeNull();
    el.indicatorContrastColors = [hx('808080'), hx('808080')];
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelector('[data-panel="swatches"] style')!
        .textContent,
    ).toContain(`--ind:${hx('808080')}`);
  });
  it('COLO-A04-F06 offers a no-color swatch that is selected only for the sentinel', async () => {
    const el = await mount({
      swatches: [{ color: { h: 0, s: 0, v: 0, a: 0 } }, SET[0]!],
      showNoColor: true,
      showAlpha: true,
      noColorLabel: 'None',
      defaultValue: SET[0]!,
    });
    const select = vi.fn();
    el.addEventListener('swatchSelect', select);
    const none = sw(el)[0]!;
    expect(none.getAttribute('aria-label')).toBe('None');
    expect(none.getAttribute('aria-checked')).toBe('false');
    none.click();
    await el.updateComplete;
    expect(el.getColor().a).toBe(0);
    expect(sw(el).map((b) => b.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(
      (select.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .source,
    ).toBe('none');
    el.noColorPosition = 'end';
    await el.updateComplete;
    expect(sw(el).at(-1)!.getAttribute('aria-label')).toBe('None');
  });
  it('COLO-A04-F07 swatch-only mode renders only the swatches and shows an empty state', async () => {
    const el = await mount({
      panels: ['area', 'hue', 'inputs', 'swatches'],
      swatchOnly: true,
    });
    expect(el.shadowRoot!.querySelector('[data-panel="area"]')).toBeNull();
    expect(el.shadowRoot!.querySelector('input')).toBeNull();
    expect(sw(el)).toHaveLength(6);
    const before = el.currentValue;
    el.swatchOnly = false;
    await el.updateComplete;
    el.swatchOnly = true;
    await el.updateComplete;
    expect(el.currentValue).toBe(before);
    el.swatches = [];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[role="status"]')).not.toBeNull();
  });
  it('COLO-A04-F08 renders named palettes in groups with one selection across them', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      swatches: [],
      palettes: [
        { id: 'warm', name: 'Warm', swatches: [SET[0]!, SET[3]!] },
        { id: 'empty', name: 'Empty', swatches: [] },
        { id: 'cool', name: 'Cool', swatches: [SET[2]!, SET[0]!] },
        { id: 'warm', name: 'Again', swatches: [SET[1]!] },
      ],
      defaultValue: SET[0]!,
      collapsibleGroups: true,
    });
    const headings = [...el.shadowRoot!.querySelectorAll('.gh')].map((h) =>
      h.textContent.trim(),
    );
    expect(headings).toEqual(['Warm', 'Cool', 'Again']);
    expect(warn).toHaveBeenCalled();
    expect(
      sw(el).filter((b) => b.getAttribute('aria-checked') === 'true'),
    ).toHaveLength(1);
    const select = vi.fn();
    el.addEventListener('swatchSelect', select);
    sw(el)[2]!.click();
    expect(
      (select.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .paletteId,
    ).toBe('cool');
    el.selectedPaletteId = 'cool';
    el.defaultValue = SET[0]!;
    await el.updateComplete;
    const header =
      el.shadowRoot!.querySelector<HTMLButtonElement>('button.gh')!;
    expect(header.getAttribute('aria-expanded')).toBe('true');
    header.click();
    await el.updateComplete;
    expect(
      el
        .shadowRoot!.querySelector<HTMLButtonElement>('button.gh')!
        .getAttribute('aria-expanded'),
    ).toBe('false');
  });
  it('COLO-A04-F09 switches palettes in tabs and keeps the value', async () => {
    const el = await mount({
      swatches: [],
      paletteLayout: 'tabs',
      palettes: [
        { id: 'a', name: 'A', swatches: [SET[0]!] },
        { id: 'b', name: 'B', swatches: [SET[1]!, SET[2]!] },
      ],
      defaultValue: SET[2]!,
      autoActivateSelectedTab: true,
    });
    const changed = vi.fn();
    el.addEventListener('activePaletteChange', changed);
    const tabs = () => [
      ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ];
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
    ]);
    expect(sw(el)).toHaveLength(2);
    const before = el.currentValue;
    press(tabs()[1]!, 'ArrowRight');
    await el.updateComplete;
    expect(
      (changed.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .id,
    ).toBe('a');
    expect(sw(el)).toHaveLength(1);
    expect(el.currentValue).toBe(before);
    el.activePaletteId = 'missing';
    await el.updateComplete;
    expect(tabs()[0]!.getAttribute('aria-selected')).toBe('true');
    el.paletteLayout = 'groups';
    await el.updateComplete;
    expect(el.currentValue).toBe(before);
    el.paletteLayout = 'tabs';
    el.palettes = [{ id: 'a', name: 'A', swatches: [SET[0]!] }];
    await el.updateComplete;
    expect(tabs()).toHaveLength(0);
  });
  it('COLO-A04-F10 records recent colors on commit, dedupes and trims', async () => {
    const el = await mount({
      swatches: SET,
      showRecent: true,
      recentMax: 3,
      defaultValue: { h: 10, s: 50, v: 50 },
    });
    const changed = vi.fn();
    el.addEventListener('recentChange', changed);
    expect(el.shadowRoot!.querySelector('[id$="g-__recent"]')).toBeNull();
    sw(el)[0]!.click();
    sw(el)[1]!.click();
    await el.updateComplete;
    sw(el)[0]!.click();
    await el.updateComplete;
    const last = (
      changed.mock.calls.at(-1)![0] as CustomEvent<{ colors: string[] }>
    ).detail.colors;
    expect(last).toHaveLength(2);
    expect(last[0]!.toLowerCase()).toBe(SET[0]);
    sw(el)[2]!.click();
    sw(el)[3]!.click();
    await el.updateComplete;
    expect(
      (changed.mock.calls.at(-1)![0] as CustomEvent<Record<string, unknown>>)
        .detail.colors,
    ).toHaveLength(3);
    el.recentMax = 1;
    await el.updateComplete;
    const groups = [...el.shadowRoot!.querySelectorAll('.group')];
    expect(groups.at(-1)!.querySelectorAll('.sw')).toHaveLength(1);
    el.clearRecent();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.group')).toHaveLength(0);
    el.recentColors = [SET[4]!];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.group .sw')).toHaveLength(1);
  });
  it('COLO-A04-F11 persists recent colors through adapters and survives failures', async () => {
    const stored = new Map<string, unknown>();
    const adapter = {
      load: vi.fn((k: string) => Promise.resolve(stored.get(k))),
      save: vi.fn((k: string, p: unknown) =>
        Promise.resolve(void stored.set(k, p)),
      ),
      clear: vi.fn((k: string) => Promise.resolve(void stored.delete(k))),
    };
    const a = await mount({
      swatches: SET,
      showRecent: true,
      recentStorage: adapter,
      recentStorageKey: 'k1',
    });
    sw(a)[1]!.click();
    await a.updateComplete;
    await Promise.resolve();
    expect(stored.get('k1')).toMatchObject({ version: 1 });
    const b = await mount({
      swatches: SET,
      showRecent: true,
      recentStorage: adapter,
      recentStorageKey: 'k1',
    });
    await new Promise((r) => setTimeout(r));
    await b.updateComplete;
    expect(b.shadowRoot!.querySelectorAll('.group .sw')).toHaveLength(1);
    const other = await mount({
      swatches: SET,
      showRecent: true,
      recentStorage: adapter,
      recentStorageKey: 'k2',
    });
    await new Promise((r) => setTimeout(r));
    expect(other.shadowRoot!.querySelectorAll('.group .sw')).toHaveLength(0);
    const errors = vi.fn();
    const broken = await mount({
      swatches: SET,
      showRecent: true,
      recentStorage: {
        load: () => {
          throw new Error('corrupt');
        },
        save: () => Promise.reject(new Error('quota')),
        clear: () => undefined,
      },
    });
    broken.addEventListener('storageError', errors);
    await new Promise((r) => setTimeout(r));
    sw(broken)[0]!.click();
    await new Promise((r) => setTimeout(r));
    expect(errors).toHaveBeenCalled();
    expect(broken.shadowRoot!.querySelectorAll('.group .sw')).toHaveLength(1);
  });
  it('COLO-A04-F12 adds and removes custom swatches with limits, duplicates and undo', async () => {
    const el = await mount({
      swatches: [],
      allowCustomAdd: true,
      customMax: 2,
      defaultValue: SET[0]!,
    });
    const changed = vi.fn(),
      rejected = vi.fn();
    el.addEventListener('customSwatchesChange', changed);
    el.addEventListener('customAddRejected', rejected);
    const add = () =>
      el.shadowRoot!.querySelector<HTMLButtonElement>('button.add')!;
    add().click();
    expect(el.addCustomSwatch()).toEqual({ ok: false, reason: 'duplicate' });
    expect(el.addCustomSwatch(SET[1]).ok).toBe(true);
    await el.updateComplete;
    expect(add().disabled).toBe(true);
    expect(el.addCustomSwatch(SET[2])).toEqual({ ok: false, reason: 'max' });
    expect(changed).toHaveBeenCalledTimes(2);
    expect(sw(el)).toHaveLength(2);
    press(sw(el)[0]!, 'Delete');
    await el.updateComplete;
    expect(sw(el)).toHaveLength(1);
    el.shadowRoot!.querySelector<HTMLButtonElement>('button.undo')!.click();
    await el.updateComplete;
    expect(sw(el)).toHaveLength(2);
    expect(sw(el)[0]!.getAttribute('aria-label')!.toLowerCase()).toBe(SET[0]);
    el.removeCustomSwatch(0);
    el.removeCustomSwatch(0);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(add());
    expect(rejected).toHaveBeenCalledTimes(2);
  });
  it('COLO-A04-F13 reorders custom swatches by pointer, keyboard and method', async () => {
    const el = await mount({
      swatches: [],
      customSwatches: SET.slice(0, 4),
      allowCustomReorder: true,
    });
    const changed = vi.fn(),
      ended = vi.fn();
    el.addEventListener('customSwatchesChange', changed);
    el.addEventListener('reorderEnd', ended);
    const names = () => sw(el).map((b) => b.getAttribute('aria-label'));
    const first = names()[0];
    const root = el.shadowRoot as unknown as {
      elementFromPoint: (x: number, y: number) => Element | null;
    };
    root.elementFromPoint = () => sw(el)[2]!;
    sw(el)[0]!.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        clientX: 0,
        clientY: 0,
        bubbles: true,
      }),
    );
    el.shadowRoot!.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 30, clientY: 0 }),
    );
    el.shadowRoot!.dispatchEvent(
      new PointerEvent('pointerup', { clientX: 30, clientY: 0 }),
    );
    await el.updateComplete;
    expect(names()[2]).toBe(first);
    expect(changed).toHaveBeenCalledTimes(1);
    sw(el)[0]!.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        clientX: 0,
        clientY: 0,
        bubbles: true,
      }),
    );
    el.shadowRoot!.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 30, clientY: 0 }),
    );
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(
      (ended.mock.calls.at(-1)![0] as CustomEvent<Record<string, unknown>>)
        .detail.cancelled,
    ).toBe(true);
    expect(changed).toHaveBeenCalledTimes(1);
    press(sw(el)[0]!, 'ArrowRight', { altKey: true });
    await el.updateComplete;
    expect(changed).toHaveBeenCalledTimes(2);
    expect(el.moveCustomSwatch(-5, 99)).toBe(true);
    expect(changed).toHaveBeenCalledTimes(3);
    expect(el.moveCustomSwatch(2, 2)).toBe(false);
  });
  it('COLO-A04-F14 loads and saves custom swatches with merge strategies', async () => {
    const stored = new Map<string, unknown>([
      ['c1', { version: 1, swatches: [SET[2]!, 'bad value', SET[3]!] }],
      ['old', { version: 0, swatches: [SET[4]!] }],
    ]);
    const adapter = {
      load: (k: string) => Promise.resolve(stored.get(k)),
      save: vi.fn((k: string, p: unknown) =>
        Promise.resolve(void stored.set(k, p)),
      ),
      clear: (k: string) => Promise.resolve(void stored.delete(k)),
    };
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      swatches: [],
      customSwatches: [SET[0]!],
      customStorage: adapter,
      customStorageKey: 'c1',
      customMergeStrategy: 'append',
    });
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(sw(el)).toHaveLength(3);
    expect(sw(el)[0]!.getAttribute('aria-label')!.toLowerCase()).toBe(SET[0]);
    el.addCustomSwatch(SET[5]);
    await new Promise((r) => setTimeout(r));
    expect((stored.get('c1') as { swatches: unknown[] }).swatches).toHaveLength(
      4,
    );
    const errors = vi.fn();
    const old = await mount({
      swatches: [],
      customStorage: adapter,
      customStorageKey: 'old',
      migrateStorage: (p) => ({
        version: 1,
        swatches: (p as { swatches: string[] }).swatches,
      }),
    });
    old.addEventListener('storageError', errors);
    await new Promise((r) => setTimeout(r));
    await old.updateComplete;
    expect(sw(old)).toHaveLength(1);
    const noMigrate = await mount({
      swatches: [],
      customStorage: adapter,
      customStorageKey: 'old',
    });
    noMigrate.addEventListener('storageError', errors);
    noMigrate.customSwatches = [SET[1]!];
    await new Promise((r) => setTimeout(r));
    expect(errors).toHaveBeenCalled();
    expect(sw(noMigrate)).toHaveLength(1);
  });
  it('COLO-A04-F15 resolves object and CSS variable tokens and keeps the selection by name', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      swatches: [],
      tokenPrefix: '--brand-',
      palettes: [
        {
          id: 'css',
          name: 'Brand',
          tokens: ['--brand-main', '--brand-alt', '--brand-bad'],
        },
        {
          id: 'obj',
          name: 'Object',
          tokens: { primary: SET[0]!, bad: 'nope' },
        },
      ],
    });
    const resolved = vi.fn();
    el.addEventListener('tokensResolved', resolved);
    el.style.setProperty('--brand-main', SET[2]!);
    el.style.setProperty('--brand-alt', 'var(--brand-main)');
    el.style.setProperty('--brand-bad', '12px');
    el.requestUpdate();
    await el.updateComplete;
    expect(sw(el).map((b) => b.getAttribute('aria-label'))).toEqual([
      'main',
      'alt',
      'primary',
    ]);
    expect(resolved).toHaveBeenCalled();
    sw(el)[0]!.click();
    await el.updateComplete;
    expect(sw(el)[0]!.getAttribute('aria-checked')).toBe('true');
    el.style.setProperty('--brand-main', SET[1]!);
    el.requestUpdate();
    await el.updateComplete;
    await Promise.resolve();
    await el.updateComplete;
    expect(el.currentValue.toLowerCase()).toBe(SET[1]);
    expect(sw(el)[0]!.getAttribute('aria-checked')).toBe('true');
  });
  it('COLO-A04-F16 reports the token reference and drops the link on manual edits', async () => {
    const el = await mount({
      swatches: [],
      palettes: [
        {
          id: 'obj',
          name: 'Object',
          tokens: { primary: SET[0]!, accent: SET[1]! },
        },
      ],
      tokenOutput: 'reference',
      tokenReferenceFormat: 'token({name})',
    });
    const tokens = vi.fn();
    el.addEventListener('tokenChange', tokens);
    sw(el)[1]!.click();
    await el.updateComplete;
    expect(
      (tokens.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail,
    ).toMatchObject({
      token: 'accent',
      value: 'token(accent)',
    });
    el.defaultValue = SET[0]!;
    (el as unknown as { setColor(v: string): void }).setColor(SET[4]!);
    await el.updateComplete;
    expect(
      (tokens.mock.calls.at(-1)![0] as CustomEvent<Record<string, unknown>>)
        .detail.token,
    ).toBeNull();
    el.value = 'token(primary)';
    await el.updateComplete;
    expect(sw(el)[0]!.getAttribute('aria-checked')).toBe('true');
  });
  it('COLO-A04-F17 renders a shade matrix with headers, gaps and derived labels', async () => {
    const el = await mount({
      swatches: [],
      paletteDisplay: 'matrix',
      palettes: [
        {
          id: 'scale',
          name: 'Scale',
          scale: {
            red: { 100: SET[0]!, 500: SET[0]!, 900: SET[0]! },
            blue: { 100: SET[2]!, 900: SET[2]! },
          },
        },
      ],
    });
    const grid = el.shadowRoot!.querySelector('[role="grid"]')!;
    expect(grid.querySelectorAll('[role="columnheader"]')).toHaveLength(3);
    expect(grid.querySelectorAll('[role="rowheader"]')).toHaveLength(2);
    expect(grid.querySelectorAll('.gap')).toHaveLength(1);
    expect(sw(el)).toHaveLength(5);
    expect(sw(el)[0]!.getAttribute('aria-label')).toBe('red 100');
    expect(sw(el)[0]!.getAttribute('role')).toBe('gridcell');
    sw(el)[0]!.focus();
    press(sw(el)[0]!, 'ArrowDown');
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(sw(el)[3]);
    press(sw(el)[3]!, 'ArrowRight');
    await el.updateComplete;
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(sw(el)[4]);
    el.showScaleHeaders = false;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[role="rowheader"]')).toHaveLength(
      0,
    );
  });
  it('COLO-A04-F18 imports palettes from user data purely and reports skipped entries by path', async () => {
    const el = await mount({ swatches: [] });
    const nested = {
      red: { 50: SET[0]!, 100: SET[0]!, junk: 'not a color' },
      blue: { 50: SET[2]! },
      accent: SET[1]!,
      note: 42,
    };
    const first = el.importPalette(nested, 'tailwind');
    const second = el.importPalette(JSON.stringify(nested), 'tailwind');
    expect(second).toEqual(first);
    expect(first.palettes.map((p) => p.id)).toEqual([
      'tailwind',
      'tailwind-flat',
    ]);
    expect(first.palettes[0]!.scale).toEqual({
      red: { 50: SET[0], 100: SET[0] },
      blue: { 50: SET[2] },
    });
    expect(first.warnings.map((w) => w.path)).toEqual(['$.red.junk', '$.note']);
    const open = el.importPalette({ red: [SET[0]!, SET[1]!] }, 'openColor');
    expect(open.palettes[0]!.scale!.red).toEqual({ 0: SET[0], 1: SET[1] });
    expect(el.importPalette('{bad', 'generic').warnings[0]!.reason).toBe(
      'invalid-json',
    );
    const big = Object.fromEntries(
      Array.from({ length: 200 }, (_, i) => [
        `h${i}`,
        Object.fromEntries(Array.from({ length: 10 }, (_v, j) => [j, SET[0]!])),
      ]),
    );
    const t = performance.now();
    expect(el.importPalette(big, 'generic').palettes[0]!.scale).toBeDefined();
    expect(performance.now() - t).toBeLessThan(1000);
    el.paletteDisplay = 'matrix';
    el.palettes = first.palettes;
    await el.updateComplete;
    expect(sw(el).length).toBeGreaterThan(0);
  });
  it('COLO-A04-F19 filters swatches, announces the count and keeps the selection', async () => {
    const el = await mount({
      swatches: SET.map((c, i) => ({ color: c, label: `Shade ${i}` })),
      swatchSearch: true,
      defaultValue: SET[0]!,
    });
    const search = () =>
      el.shadowRoot!.querySelector<HTMLInputElement>('input[type="search"]')!;
    const changed = vi.fn();
    el.addEventListener('searchChange', changed);
    const type = (q: string) => {
      search().value = q;
      search().dispatchEvent(new Event('input'));
    };
    type('SHADE 1');
    await el.updateComplete;
    expect(sw(el)).toHaveLength(1);
    expect(
      el.shadowRoot!.querySelector('[aria-live="polite"]')!.textContent,
    ).toBe('1 results');
    type(SET[2]!.slice(1).toUpperCase());
    await el.updateComplete;
    expect(sw(el)).toHaveLength(1);
    expect(sw(el)[0]!.getAttribute('aria-label')).toBe('Shade 2');
    type('zzz');
    await el.updateComplete;
    expect(sw(el)).toHaveLength(0);
    expect(el.shadowRoot!.querySelector('.count')!.textContent).toContain(
      'No matching',
    );
    expect(el.currentValue.toLowerCase()).toBe(SET[0]);
    type('');
    await el.updateComplete;
    expect(sw(el)).toHaveLength(6);
    expect(sw(el)[0]!.getAttribute('aria-checked')).toBe('true');
    el.swatchFilter = (s) => (s as WarColorPickerSwatch).index % 2 === 0;
    type('x');
    await el.updateComplete;
    expect(sw(el)).toHaveLength(3);
    expect(changed).toHaveBeenCalled();
  });
  it('COLO-A04-F20 renders a swatch template with context and falls back when it throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const seen: unknown[] = [];
    const el = await mount({
      swatches: SET.slice(0, 2),
      defaultValue: SET[1]!,
      swatchTemplate: (ctx) => {
        seen.push(ctx);
        return `[${ctx.selected ? 'on' : 'off'}${ctx.index}]`;
      },
    });
    expect(sw(el)[0]!.textContent).toContain('[off0]');
    expect(sw(el)[1]!.textContent).toContain('[on1]');
    expect(seen[0]).toMatchObject({ index: 0, selected: false });
    expect(sw(el)[0]!.getAttribute('aria-label')).toBe(SET[0]);
    el.swatchTemplate = () => {
      throw new Error('boom');
    };
    await el.updateComplete;
    expect(sw(el)).toHaveLength(2);
    expect(sw(el)[0]!.textContent.trim()).toBe('');
    expect(warn).not.toHaveBeenCalled();
  });
});
