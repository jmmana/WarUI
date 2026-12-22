import { html, nothing } from 'lit';
import { virtualScrollerDensities, virtualScrollerSizeTokens } from './virtual-scroller-theme.js';
import { VirtualScrollerHeadless } from './virtual-scroller-headless.js';
import type { PropertyValues } from 'lit';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** Density, class hooks and style diagnostics. */
export abstract class VirtualScrollerStyling extends VirtualScrollerHeadless {
  protected styleWarn(kind: string, message: string): void {
    if (!this.devDiagnostics || this.warnedStyle.has(kind)) return;
    this.warnedStyle.add(kind);
    this.send('stylewarning', { kind, message });
  }

  protected retryAfterError(): void {
    this.errorRetries++;
    this.send('retry', { attempt: this.errorRetries });
  }

  /** Re-reads item sizes after a size-affecting token changes, keeping the anchor. */
  remeasure(): void {
    const first = this.rangeOf().visibleStart;
    const within = this.scrollOffset - this.offsetOf(first);
    this.measured.clear();
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.setScroll(this.offsetOf(first) + within);
    });
  }

  protected applyDensity(): void {
    const raw = this.density as string;
    if (raw !== 'standard') this.densityTouched = true;
    if (!this.densityTouched) return;
    const names = {
      compact: 'compact',
      standard: 'standard',
      comfortable: 'comfortable',
      spacious: 'comfortable',
    } as const;
    const mapped = names[raw as keyof typeof names] ?? 'standard';
    if (mapped === this.lastDensityName) return;
    const preset = virtualScrollerDensities[mapped];
    const first = this.rangeOf().visibleStart;
    const within = this.scrollOffset - this.offsetOf(first);
    const had = this.lastDensityName !== '';
    this.lastDensityName = mapped;
    this.style.setProperty('--war-vs-density-scale', String(preset.scale));
    this.style.setProperty(
      '--war-vs-item-padding-block',
      `${preset.paddingBlock}px`,
    );
    this.setAttribute('data-density', mapped);
    const userSet = this.itemSize !== 32 && this.itemSize !== this.autoItemSize;
    if (!userSet) {
      this.autoItemSize = preset.itemSize;
      this.itemSize = preset.itemSize;
    }
    this.send('densitychange', { density: mapped, itemSize: this.itemSize });
    if (had)
      void this.updateComplete.then(() =>
        this.setScroll(this.offsetOf(first) + within),
      );
  }

  protected applyClassHooks(): void {
    const prefix = this.classPrefix || 'war-vs';
    const port = this.viewportEl;
    if (port) {
      const before = this.ownedClasses.get(port) ?? [];
      port.classList.remove(...before);
      const now = [
        ...this.viewportClass.split(/\s+/).filter(Boolean),
        ...(this.flagScrolling ? [`${prefix}--scrolling`] : []),
      ];
      port.classList.add(...now);
      this.ownedClasses.set(port, now);
    }
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>('.item')) {
      const index = Number(node.dataset.index);
      const state = {
        focused: this.focusAt === index && this.focusKey !== undefined,
        selected:
          this.selectionMode !== 'none' && this.isSelected(this.keyOf(index)),
        active: index === this.activeIndex,
        scrolling: this.flagScrolling,
      };
      const before = this.ownedClasses.get(node) ?? [];
      node.classList.remove(...before);
      const user = this.itemClass?.(this.itemAt(index), index, state) ?? [];
      const now = [
        ...(state.focused ? [`${prefix}__item--focused`] : []),
        ...(state.selected ? [`${prefix}__item--selected`] : []),
        ...(state.active ? [`${prefix}__item--active`] : []),
        ...(Array.isArray(user) ? user : user.split(/\s+/)).filter(Boolean),
      ];
      node.classList.add(...now);
      this.ownedClasses.set(node, now);
    }
  }

  protected themeUpdated(changed: PropertyValues): void {
    const theme = this.resolvedTheme;
    if (theme !== this.lastTheme) {
      const first = this.lastTheme === '';
      this.lastTheme = theme;
      this.setAttribute('data-war-theme', theme);
      if (!first) this.send('themechange', { theme, requested: this.theme });
    }
    if (changed.has('themeTokens')) {
      const next = this.themeTokens ?? {};
      for (const name of this.appliedTokens)
        if (!(name in next)) this.style.removeProperty(name);
      this.appliedTokens = new Set(Object.keys(next));
      for (const [name, value] of Object.entries(next))
        this.style.setProperty(name, value);
      if (
        Object.keys(next).some((n) => virtualScrollerSizeTokens.includes(n)) &&
        changed.get('themeTokens') !== undefined
      )
        this.remeasure();
    }
    this.applyDensity();
    if (this.scrollbar !== null) {
      const effective = this.resolvedScrollbar;
      if (this.customScrollbar !== (effective === 'overlay'))
        this.customScrollbar = effective === 'overlay';
      if (this.scrollbar === 'auto' && effective === 'native') {
        if (this.lastFallback !== 'forced-colors') {
          this.lastFallback = 'forced-colors';
          this.send('scrollbarfallback', { reason: 'forced-colors' });
        }
      } else this.lastFallback = '';
    }
    this.applyClassHooks();
    if (this.styleInjection !== 'constructable' && this.shadowRoot)
      this.shadowRoot.adoptedStyleSheets = [];
    if (this.devDiagnostics) this.diagnoseStyles();
  }

  protected diagnoseStyles(): void {
    for (const node of this.renderRoot.querySelectorAll<HTMLElement>('.item')) {
      const child = node.firstElementChild as HTMLElement | null;
      const margin = child?.style.margin || child?.style.marginTop;
      if (margin && margin !== '0' && margin !== '0px')
        this.styleWarn(
          'item-margin',
          'items must not use margins; use gap or padding',
        );
      const transition = child?.style.transition ?? '';
      if (/\b(height|width|top|left|margin|padding|all)\b/.test(transition))
        this.styleWarn(
          'size-transition',
          'size-affecting transitions break measurement',
        );
    }
  }

  protected renderStyleLink(): WarVirtualScrollerTemplateResult | typeof nothing {
    return this.styleInjection === 'link' && this.styleHref
      ? html`<link
          rel="stylesheet"
          href=${this.styleHref}
          nonce=${this.nonce || nothing}
        />`
      : nothing;
  }
}
