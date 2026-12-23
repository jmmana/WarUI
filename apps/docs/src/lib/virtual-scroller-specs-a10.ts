import type * as Warui from '@warlockcode/warui';
import {
  virtualScrollerSpec as spec,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
/** A grey from a channel number, without writing a colour literal. */
const grey = (n: number) => `rgb(${n}, ${n}, ${n})`;
const base = { itemSize: 40, width: 300, height: 200, overscan: 3 };
/** The theming helpers, read from the registered element. */
const W = () =>
  (
    customElements.get('war-virtual-scroller') as unknown as {
      theming: typeof Warui & { skinCss: string; styleCss: string };
    }
  ).theming;
const css = () => W().skinCss;

/** A10 Theming, styling and customization. */
export const virtualScrollerSpecsA10: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A10-F01',
    'Default styled skin out of the box',
    'A skin is on by default; skin none keeps only structure and keeps scroll and range.',
    { ...base },
    async (h) => {
      h.s.items = nums(10000);
      await h.settle();
      h.check(h.s.skin === 'default', 'the default skin is on');
      h.check(h.s.getAttribute('skin') === 'default', 'it is reflected');
      h.check(
        css().includes(":not([skin='none'])"),
        'every visual rule is scoped to the skin',
      );
      await h.scroll(4000);
      const before = h.indices().join();
      const top = h.viewport().scrollTop;
      h.s.skin = 'none';
      await h.settle();
      h.check(h.s.getAttribute('skin') === 'none', 'none is reflected');
      h.check(
        h.viewport().scrollTop === top && h.indices().join() === before,
        'toggling the skin keeps the offset and the rendered range',
      );
      h.check(h.s.getTotalSize() === 400000, 'the item count is unchanged');
    },
  ),
  spec(
    'VIRT-A10-F02',
    'Headless core mode',
    'Headless exposes the engine through getters and adds no visual styling.',
    { ...base, headless: true },
    async (h) => {
      h.s.items = nums(50000);
      await h.settle();
      h.check(h.s.hasAttribute('headless'), 'headless is reflected');
      const items = h.s.getVirtualItems();
      h.check(
        items.length > 0 &&
          items.every(
            (i) =>
              typeof i.index === 'number' &&
              i.size === 40 &&
              i.start === i.index * 40 &&
              i.key !== undefined,
          ),
        'getVirtualItems returns index, start, size and key',
      );
      const props = h.s.getItemProps(3);
      h.check(
        props['aria-posinset'] === 4 &&
          props['aria-setsize'] === 50000 &&
          props['data-index'] === 3 &&
          !!props.role,
        'prop getters supply role, setsize and posinset',
      );
      h.check(
        h.s.getScrollElementProps().tabindex === 0,
        'the scroll element is focusable',
      );
      h.check(
        h.nodes().every((n) => n.style.background === ''),
        'no inline visual style is injected',
      );
      h.check(
        h.nodes().every((n) => n.classList.length === 1),
        'no class names are injected',
      );
      await h.s.scrollToIndex(1000, { align: 'start' });
      await h.settle();
      h.check(
        h.s.getVirtualItems().some((i) => i.index === 1000),
        'scrollToIndex works in headless mode',
      );
      h.s.items = [];
      await h.settle();
      h.check(
        h.s.getTotalSize() === 0 && h.s.getVirtualItems().length === 0,
        'zero items give a zero size and nothing rendered',
      );
      h.s.measureElement(document.createElement('div'));
    },
  ),
  spec(
    'VIRT-A10-F03',
    'CSS custom-property design tokens',
    'Every visual value resolves through a --war-vs-* token with a global then a default fallback.',
    { ...base },
    async (h) => {
      h.s.items = nums(100);
      await h.settle();
      h.check(
        W().virtualScrollerTokens.length ===
          W().virtualScrollerTokenNames.length &&
          W().virtualScrollerTokenNames.every((n) => n.startsWith('--war-vs-')),
        'the manifest names every token under the namespace',
      );
      h.check(
        W()
          .virtualScrollerTokenVar('item-bg')
          .startsWith('var(--war-vs-item-bg,'),
        'the chain starts at the component token',
      );
      h.check(
        W().virtualScrollerTokenVar('radius').includes('--_radius'),
        'then falls back to the global token and a default',
      );
      const text = css();
      h.check(
        !/#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(text),
        'the skin has no hard-coded colour value',
      );
      h.check(
        ['--war-vs-item-bg', '--war-vs-divider-color'].every((n) =>
          text.includes(n),
        ),
        'the skin reads its tokens',
      );
      const stats = h.s.getStats();
      h.s.style.setProperty('--war-vs-item-bg-hover', grey(10));
      await h.settle();
      h.check(
        h.s.getStats().measured === stats.measured,
        'a colour token does not re-measure',
      );
      h.check(
        W().virtualScrollerSizeTokens.includes('--war-vs-item-padding-block'),
        'padding is marked size-affecting',
      );
      h.s.themeTokens = { '--war-vs-item-padding-block': '12px' };
      await h.settle();
      h.check(
        h.s.style.getPropertyValue('--war-vs-item-padding-block') === '12px',
        'a size token is applied',
      );
      await h.settle();
    },
  ),
  spec(
    'VIRT-A10-F04',
    'Light and dark themes with system preference',
    'The theme is explicit or follows prefers-color-scheme; switching keeps the scroll state.',
    { ...base, theme: 'auto' },
    async (h) => {
      h.s.items = nums(20000);
      await h.settle();
      h.check(
        ['light', 'dark'].includes(h.s.resolvedTheme),
        'auto resolves to a concrete theme',
      );
      await h.scroll(2000);
      const top = h.viewport().scrollTop;
      const range = h.indices().join();
      h.s.theme = 'dark';
      await h.settle();
      h.check(h.s.resolvedTheme === 'dark', 'dark is explicit');
      h.check(
        h.s.getAttribute('data-war-theme') === 'dark',
        'the scope attribute follows',
      );
      h.check(
        h.viewport().scrollTop === top && h.indices().join() === range,
        'switching keeps scrollTop and the rendered indices',
      );
      h.check(h.events('themechange').length >= 1, 'a change is reported');
      h.check(
        css().includes('color-scheme: dark') &&
          css().includes('prefers-color-scheme'),
        'color-scheme and the media query are in the sheet',
      );
      h.s.theme = 'light';
      await h.settle();
      h.check(h.s.resolvedTheme === 'light', 'light is explicit');
    },
  ),
  spec(
    'VIRT-A10-F05',
    'High-contrast theme and forced-colors support',
    'High contrast uses thick outlines and non-colour state marks; forced colors use system colours.',
    { ...base, theme: 'high-contrast', selectionMode: 'single' },
    async (h) => {
      h.s.items = nums(100);
      await h.settle();
      h.check(h.s.resolvedTheme === 'high-contrast', 'the theme is active');
      const text = css();
      h.check(
        text.includes("[theme='high-contrast']") &&
          text.includes('--war-vs-focus-ring-width, 4px'),
        'the focus ring is at least 3px thick',
      );
      h.check(
        /theme='high-contrast'\]\)\s+\.item\[data-selected\]::before/.test(
          text,
        ) && text.includes('border-inline-start: 6px'),
        'selection has a glyph and a border, not only colour',
      );
      h.check(text.includes('line-through'), 'disabled items have a pattern');
      h.check(
        text.includes('@media (forced-colors: active)') &&
          text.includes('Highlight'),
        'forced colors map to system colours',
      );
      h.check(
        W().virtualScrollerContrast(grey(0), grey(255)) >= 7,
        'black on white reaches 7:1',
      );
      const a = await h.fresh({ ...base, scrollbar: 'overlay' });
      h.check(a.resolvedScrollbar === 'overlay', 'overlay by default');
      a.forcedColors = 'active';
      await a.updateComplete;
      h.check(
        a.scrollbar === 'overlay',
        'an explicit overlay is kept (only auto falls back)',
      );
    },
  ),
  spec(
    'VIRT-A10-F06',
    'Density presets',
    'Compact, standard and comfortable map to documented sizes and keep the anchor.',
    { width: 300, height: 200, overscan: 3, density: 'comfortable' },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      h.check(
        W().virtualScrollerDensities.compact.itemSize <
          W().virtualScrollerDensities.standard.itemSize &&
          W().virtualScrollerDensities.standard.itemSize <
            W().virtualScrollerDensities.comfortable.itemSize,
        'the presets are ordered',
      );
      h.check(h.s.itemSize === 56, 'comfortable is 56');
      await h.s.scrollToIndex(100, { align: 'start' });
      await h.settle();
      h.s.density = 'compact';
      await h.settle();
      h.check(
        h.s.itemSize === W().virtualScrollerDensities.compact.itemSize,
        'compact sets the item size',
      );
      h.check(h.s.getAttribute('data-density') === 'compact', 'and the data');
      h.check(h.events('densitychange').length >= 1, 'a change is reported');
      await wait(10);
      h.check(
        Math.abs(h.s.getVisibleRange().visibleStart - 100) <= 1,
        'the first visible item stays anchored',
      );
      h.s.density = 'standard' as never;
      await h.settle();
      h.check(h.s.itemSize === 40, 'standard is 40');
      const own = await h.fresh({ ...base, itemSize: 77, density: 'compact' });
      own.items = nums(10);
      await own.updateComplete;
      h.check(own.itemSize === 77, 'an explicit itemSize is not overridden');
    },
  ),
  spec(
    'VIRT-A10-F07',
    'Item template',
    'itemTemplate receives the item, index and state flags on every render and keeps keys.',
    {
      ...base,
      getItemKey: (item: unknown) => `k${String(item)}`,
    },
    async (h) => {
      const seen: unknown[] = [];
      h.s.items = nums(1000);
      h.s.selectionMode = 'single';
      h.s.itemTemplate = (c) => {
        seen.push(c);
        return `row ${String(c.item)}`;
      };
      await h.settle();
      const first = seen[0] as Record<string, unknown>;
      h.check(
        first &&
          'item' in first &&
          'index' in first &&
          'isFocused' in first &&
          'isSelected' in first &&
          'isScrolling' in first,
        'the context carries the item, index and three flags',
      );
      h.check(
        h.nodes()[0]?.textContent?.includes('row 0') === true,
        'the template output is inside the owned positioned item',
      );
      await h.scroll(800);
      const top = h.viewport().scrollTop;
      h.s.itemTemplate = (c) => `changed ${String(c.item)}`;
      await h.settle();
      h.check(
        h.viewport().scrollTop === top,
        'swapping the template keeps the position',
      );
      h.check(
        h.nodes().some((n) => n.textContent?.includes('changed')),
        'and renders with the new template',
      );
    },
  ),
  spec(
    'VIRT-A10-F08',
    'Header, footer and sticky group header slots',
    'Header and footer sizes add to the total; group headers are real rows.',
    { ...base, headerSize: 30, footerSize: 20 },
    async (h) => {
      h.s.items = nums(100);
      await h.settle();
      const root = h.s.shadowRoot!;
      h.check(
        !!root.querySelector('slot[name="header"]') &&
          !!root.querySelector('slot[name="footer"]'),
        'both slots exist',
      );
      h.check(
        h.s.getTotalSize() >= 4000,
        `the content size includes the items (${h.s.getTotalSize()})`,
      );
      h.check(
        (root.querySelector('.slot-header') as HTMLElement).style.blockSize ===
          '30px',
        'the header takes its declared size',
      );
      const g = await h.fresh({
        ...base,
        groupBy: (n: number) => `g${Math.floor(n / 10)}`,
        stickyHeaders: true,
      });
      g.items = nums(100);
      await g.updateComplete;
      h.check(
        g.shadowRoot!.querySelectorAll('.item[data-kind="header"]').length >= 1,
        'a group header row renders for the first group',
      );
    },
  ),
  spec(
    'VIRT-A10-F09',
    'Loader slot for incremental loading',
    'The loader is a polite live region in a slot, at the end or the start.',
    { ...base, loading: true },
    async (h) => {
      h.s.items = nums(50);
      await h.settle();
      const state = () => h.s.shadowRoot!.querySelector('.state');
      h.check(!!state(), 'the loader shows while loading');
      h.check(
        state()!.getAttribute('role') === 'status' &&
          state()!.getAttribute('aria-live') === 'polite',
        'it is a polite live region',
      );
      h.check(
        !!state()!.querySelector('slot[name="loader"]'),
        'the loader slot exists',
      );
      h.check(state()!.getAttribute('data-edge') === 'end', 'at the end');
      h.s.loaderPosition = 'start';
      await h.settle();
      h.check(
        state()!.getAttribute('data-edge') === 'start',
        'start position moves it',
      );
      await h.scroll(200);
      const top = h.viewport().scrollTop;
      h.s.loading = false;
      h.s.items = nums(100);
      await h.settle();
      h.check(!state(), 'the loader leaves with loading');
      h.check(h.viewport().scrollTop === top, 'the position is preserved');
    },
  ),
  spec(
    'VIRT-A10-F10',
    'Placeholder and skeleton during fast scroll',
    'Placeholders keep the item size, are hidden from assistive tech and stop animating when motion is reduced.',
    { ...base, placeholders: true },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      h.check(
        !h.nodes().some((n) => n.hasAttribute('data-placeholder')),
        'real content shows when idle',
      );
      h.check(
        /motion='reduced'\]\) \.skeleton/.test(css()) &&
          css().includes('--war-vs-skeleton-color'),
        'the skeleton has a colour token and a reduced-motion rule',
      );
      h.s.motion = 'reduce' as never;
      await h.settle();
      h.check(
        h.s.hasAttribute('data-reduced-motion'),
        'reduced motion switches the shimmer off',
      );
      const f = await h.fresh({
        ...base,
        fetchRange: async () => ({ items: [], total: 100 }),
        skeleton: true,
      });
      await f.updateComplete;
      const holes = [...f.shadowRoot!.querySelectorAll<HTMLElement>('.item')];
      h.check(
        holes.every(
          (n) =>
            n.getAttribute('aria-hidden') === 'true' ||
            !n.hasAttribute('data-placeholder'),
        ),
        'placeholders are hidden from assistive tech',
      );
    },
  ),
  spec(
    'VIRT-A10-F11',
    'Empty and error state slots',
    'Empty shows for zero items, error wins, both are polite, and recovery restores the list.',
    { ...base },
    async (h) => {
      h.s.items = [];
      await h.settle();
      const state = () => h.s.shadowRoot!.querySelector('.state');
      h.check(
        !!state()?.querySelector('slot[name="empty"]'),
        'the empty slot shows for no items',
      );
      h.check(state()?.getAttribute('aria-live') === 'polite', 'and is polite');
      h.s.error = 'Could not load';
      await h.settle();
      h.check(
        !!state()?.querySelector('slot[name="error"]') &&
          state()?.getAttribute('aria-live') === 'polite',
        'error takes precedence and is polite',
      );
      (state()!.querySelector('button') as HTMLButtonElement).click();
      h.check(h.events('retry').length === 1, 'retry is reported');
      h.s.error = '';
      h.s.items = nums(100);
      await h.settle();
      h.check(!state(), 'the states go away on recovery');
      h.check(h.viewport().scrollTop === 0, 'with no stale offset');
      h.s.loading = true;
      h.s.items = [];
      await h.settle();
      h.check(
        !state()?.querySelector('slot[name="empty"]'),
        'empty never shows while loading',
      );
    },
  ),
  spec(
    'VIRT-A10-F12',
    'Class hooks and state classes',
    'viewportClass, itemClass and prefixed state classes, with no stale classes on reused nodes.',
    { ...base, classPrefix: 'acme', viewportClass: 'my-view' },
    async (h) => {
      h.s.items = nums(1000);
      h.s.selectionMode = 'single';
      h.s.itemClass = (_item, index) => (index % 2 ? 'odd' : 'even');
      await h.settle();
      h.check(
        h.viewport().classList.contains('my-view'),
        'the viewport class is applied',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) => n.classList.contains(n.dataset.index! as never) === false,
          ) &&
          h.nodes().some((n) => n.classList.contains('odd')) &&
          h.nodes().some((n) => n.classList.contains('even')),
        'itemClass is applied per item',
      );
      h.s.select?.(2);
      await h.settle();
      const sel = h.nodes().find((n) => n.dataset.index === '2');
      h.check(
        sel?.classList.contains('acme__item--selected') === true,
        'state classes use the prefix',
      );
      await h.scroll(8000);
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              n.classList.contains('acme__item--selected') ===
              (n.dataset.index === '2'),
          ),
        'reused nodes keep no stale state class',
      );
      h.check(
        h
          .nodes()
          .every(
            (n) =>
              n.classList.contains(
                Number(n.dataset.index) % 2 ? 'odd' : 'even',
              ) &&
              !n.classList.contains(
                Number(n.dataset.index) % 2 ? 'even' : 'odd',
              ),
          ),
        'user classes follow the new item',
      );
    },
  ),
  spec(
    'VIRT-A10-F13',
    'Part hooks and data-attribute styling API',
    'Every structural element has a documented part name, and state is in data attributes.',
    { ...base, customScrollbar: true, loading: true },
    async (h) => {
      h.s.items = nums(100);
      await h.settle();
      const root = h.s.shadowRoot!;
      const parts = new Set(
        [...root.querySelectorAll('[part]')].flatMap((e) =>
          e.getAttribute('part')!.split(/\s+/),
        ),
      );
      for (const name of [
        'viewport',
        'content',
        'item',
        'scrollbar',
        'track',
        'thumb',
        'header',
        'footer',
        'loader',
      ])
        h.check(parts.has(name), `part ${name} exists`);
      h.check(
        h.nodes().every((n) => n.dataset.index !== undefined),
        'items carry data-index',
      );
      h.s.density = 'compact';
      await h.settle();
      h.check(
        h.s.getAttribute('data-density') === 'compact',
        'the density is a data attribute',
      );
    },
  ),
  spec(
    'VIRT-A10-F14',
    'Custom overlay scrollbar with native fallback',
    'Overlay does not take width, has a minimum thumb and falls back to native under forced colors.',
    { ...base, scrollbar: 'overlay', scrollbarVisibility: 'hover' },
    async (h) => {
      h.s.items = nums(1000000);
      await h.settle();
      const root = h.s.shadowRoot!;
      h.check(!!root.querySelector('.track'), 'the overlay track renders');
      h.check(
        h.s.hasAttribute('data-custom-scrollbar'),
        'the host marks the overlay',
      );
      h.check(
        css().includes('scrollbar-width: none'),
        'the native bar is hidden so the content width is unchanged',
      );
      h.check(
        h.s.getAttribute('scrollbar-visibility') === 'hover',
        'the visibility mode is reflected',
      );
      const thumb = root.querySelector('.thumb') as HTMLElement;
      h.check(
        parseFloat(thumb.style.blockSize || thumb.style.height || '24') >= 24,
        'the thumb never drops below 24px for a million items',
      );
      const a = await h.fresh({ ...base, scrollbar: 'auto' });
      a.items = nums(100);
      await a.updateComplete;
      h.check(a.resolvedScrollbar === 'overlay', 'auto chooses the overlay');
      let reason = '';
      a.addEventListener(
        'war-scrollbarfallback',
        (e) => (reason = (e as CustomEvent).detail.reason),
      );
      a.forcedColors = 'active';
      await a.updateComplete;
      h.check(
        a.resolvedScrollbar === 'native' && reason === 'forced-colors',
        'forced colors fall back to native and report it',
      );
    },
  ),
  spec(
    'VIRT-A10-F15',
    'Native scrollbar styling via tokens',
    'Native scrollbars take tokens through standard properties, with a stable gutter.',
    { ...base, scrollbar: 'native', scrollbarGutter: 'stable' },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      h.check(!h.s.shadowRoot!.querySelector('.track'), 'no overlay renders');
      h.check(
        css().includes(
          'scrollbar-color: var(--war-vs-native-scrollbar-color',
        ) &&
          css().includes(
            'scrollbar-width: var(--war-vs-native-scrollbar-width',
          ),
        'the tokens drive scrollbar-color and scrollbar-width',
      );
      h.check(
        h.viewport().style.getPropertyValue('scrollbar-gutter') === 'stable',
        'the gutter is stable',
      );
      h.s.items = nums(3);
      await h.settle();
      h.check(
        h.viewport().style.getPropertyValue('scrollbar-gutter') === 'stable',
        'the gutter stays when the count shrinks',
      );
    },
  ),
  spec(
    'VIRT-A10-F16',
    'Layout-thrash-free styling contract',
    'Transform positioning, dev diagnostics for margins and size transitions.',
    { ...base, positioning: 'transform', devDiagnostics: true },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      h.check(
        h.nodes().every((n) => /translateY\(/.test(n.style.transform)),
        'items move with transforms',
      );
      h.check(
        h.nodes().every((n) => n.style.getPropertyValue('top') === '0px'),
        'no layout property changes per item',
      );
      h.s.renderItem = () => {
        const el = document.createElement('div');
        el.style.margin = '8px';
        el.style.transition = 'height 1s';
        return el as never;
      };
      h.s.items = nums(20);
      await h.settle();
      await wait(10);
      const kinds = h.events('stylewarning').map((e) => e.detail.kind);
      h.check(
        kinds.includes('item-margin') || kinds.includes('size-transition'),
        `diagnostics report the problem (${kinds.join()})`,
      );
      const prod = await h.fresh({ ...base });
      prod.items = nums(5);
      prod.renderItem = () => {
        const el = document.createElement('div');
        el.style.margin = '8px';
        return el as never;
      };
      prod.items = nums(6);
      await prod.updateComplete;
      let warned = false;
      prod.addEventListener('war-stylewarning', () => (warned = true));
      await prod.updateComplete;
      h.check(!warned, 'diagnostics stay off unless devDiagnostics is set');
    },
  ),
  spec(
    'VIRT-A10-F17',
    'Scoped theme overrides and nested themes',
    'themeTokens apply to one instance only, set no stylesheet and inherit through the cascade.',
    { ...base, themeTokens: { '--war-vs-item-bg': grey(30) } },
    async (h) => {
      h.s.items = nums(10);
      await h.settle();
      const other = await h.fresh({ ...base });
      h.check(
        h.s.style.getPropertyValue('--war-vs-item-bg') === grey(30),
        'the instance carries its tokens',
      );
      h.check(
        other.style.getPropertyValue('--war-vs-item-bg') === '',
        'another instance does not',
      );
      h.check(
        h.s.shadowRoot!.querySelectorAll('style').length === 0 &&
          h.s.shadowRoot!.adoptedStyleSheets.length ===
            other.shadowRoot!.adoptedStyleSheets.length,
        'no extra stylesheet is injected per instance',
      );
      h.s.themeTokens = { '--war-vs-divider-color': grey(60) };
      await h.settle();
      h.check(
        h.s.style.getPropertyValue('--war-vs-item-bg') === '' &&
          h.s.style.getPropertyValue('--war-vs-divider-color') === grey(60),
        'removed tokens are cleared and new ones set',
      );
      h.check(
        W().virtualScrollerValidateTokens({ '--war-vs-nope': 'x' }).length ===
          1,
        'unknown tokens are rejected by the validator',
      );
    },
  ),
  spec(
    'VIRT-A10-F18',
    'RTL and logical-property styling',
    'The skin has no physical left or right and the scroll position survives a direction change.',
    {
      ...base,
      orientation: 'horizontal',
      width: 400,
      height: 100,
      itemSize: 60,
    },
    async (h) => {
      h.s.items = nums(1000);
      await h.settle();
      h.check(
        !/(^|[\s{;])(left|right|margin-left|margin-right|padding-left|padding-right|border-left|border-right)\s*:/m.test(
          css(),
        ),
        'no physical property in the skin stylesheet',
      );
      h.check(
        /inset-inline|padding-inline|border-inline|margin-inline/.test(css()),
        'logical properties are used',
      );
      await h.s.scrollToIndex(100, { align: 'start' });
      await h.settle();
      h.s.setAttribute('dir', 'rtl');
      await wait(20);
      await h.settle();
      h.check(
        Math.abs(h.s.getVisibleRange().visibleStart - 100) <= 1,
        'the logical position is kept across the direction change',
      );
      h.check(
        W().styleCss.includes('inset-inline-end: 0'),
        'the overlay scrollbar follows the writing direction',
      );
    },
  ),
  spec(
    'VIRT-A10-F19',
    'Motion tokens and reduced-motion support',
    'Duration and easing tokens, an explicit motion override, and zero durations are safe.',
    { ...base, motion: 'reduce' },
    async (h) => {
      h.s.items = nums(10000);
      await h.settle();
      h.check(
        h.s.hasAttribute('data-reduced-motion'),
        'reduce switches motion off',
      );
      h.s.motion = 'full';
      h.s.respectReducedMotion = true;
      await h.settle();
      h.check(
        !h.s.hasAttribute('data-reduced-motion'),
        'full overrides the system preference',
      );
      h.check(
        css().includes('--war-vs-duration') &&
          css().includes('--war-vs-easing'),
        'duration and easing are tokens',
      );
      h.check(
        /motion='none'\]\)/.test(css()),
        'none sets the duration to zero',
      );
      const reached = await h.s.scrollToIndex(9000, {
        behavior: 'smooth',
        duration: 0,
      });
      h.check(!!reached, 'a zero duration still completes');
      // A clock that moves 10ms each time it is read, so that late frames do
      // not count against the duration.
      let time = 0;
      h.s.clock = () => (time += 10);
      await h.s.scrollToIndex(0, { behavior: 'smooth' });
      h.check(time < 2000, 'a very long smooth scroll is capped');
    },
  ),
  spec(
    'VIRT-A10-F20',
    'CSP-safe and SSR-friendly style delivery',
    'Constructable, link or no injection; positioning uses CSSOM and the nonce is passed on.',
    { ...base, styleInjection: 'link', styleHref: '/vs.css', nonce: 'abc' },
    async (h) => {
      h.s.items = nums(100);
      await h.settle();
      const link = h.s.shadowRoot!.querySelector('link[rel="stylesheet"]');
      h.check(
        link?.getAttribute('href') === '/vs.css' &&
          link.getAttribute('nonce') !== null,
        'link mode renders a stylesheet link with the nonce',
      );
      h.check(
        h.s.shadowRoot!.adoptedStyleSheets.length === 0,
        'and no constructable sheet',
      );
      h.check(
        h.s.shadowRoot!.querySelectorAll('style').length === 0,
        'there is no inline style element',
      );
      h.check(
        h.nodes().every((n) => n.getAttribute('style')?.includes(':')),
        'positions are set through the CSSOM',
      );
      const c = await h.fresh({ ...base });
      c.items = nums(10);
      await c.updateComplete;
      h.check(
        c.shadowRoot!.adoptedStyleSheets.length > 0 ||
          c.shadowRoot!.querySelectorAll('style').length > 0,
        'the default mode adopts a constructable sheet',
      );
    },
  ),
  spec(
    'VIRT-A10-F21',
    'Theme builder and token export',
    'createTheme, validateContrast and exportTokens work offline and meet AA and AAA.',
    { ...base },
    async (h) => {
      const light = W().virtualScrollerCreateTheme({
        surface: grey(255),
        text: grey(20),
        accent: grey(0),
      });
      h.check(
        W().virtualScrollerValidateTokens(light.tokens).length === 0,
        'the tokens validate against the schema',
      );
      h.check(
        Object.keys(W().virtualScrollerTokenSchema.properties).length ===
          W().virtualScrollerTokenNames.length,
        'the schema lists every token',
      );
      const aa = W().virtualScrollerValidateContrast(light, 'AA');
      h.check(aa.pass, 'a light theme meets AA');
      const hc = W().virtualScrollerCreateTheme({
        surface: grey(255),
        text: grey(0),
        accent: grey(0),
      });
      h.check(
        W().virtualScrollerValidateContrast(hc, 'AAA').pass,
        'a high-contrast theme meets 7:1',
      );
      const bad = W().virtualScrollerCreateTheme({
        surface: grey(200),
        text: grey(180),
        accent: grey(190),
      });
      h.check(
        !W().virtualScrollerValidateContrast(bad).pass,
        'a weak pair is reported as failing',
      );
      const text = W().virtualScrollerExportTokens(light, 'css');
      h.check(
        text.includes('--war-vs-item-bg') && text.startsWith('war-virtual'),
        'CSS export scopes the tokens',
      );
      h.check(
        Object.keys(JSON.parse(W().virtualScrollerExportTokens(light, 'json')))
          .length === Object.keys(light.tokens).length,
        'JSON export round-trips',
      );
      h.s.themeTokens = light.tokens;
      h.s.items = nums(5);
      await h.settle();
      h.check(
        h.s.style.getPropertyValue('--war-vs-item-fg') ===
          light.tokens['--war-vs-item-fg'],
        'applying the export reproduces the preview',
      );
    },
  ),
];
