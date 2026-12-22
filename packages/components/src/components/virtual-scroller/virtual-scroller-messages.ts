import { html } from 'lit';
import { virtualScrollerText } from './virtual-scroller-a11y.js';
import {
  virtualScrollerAlphabet,
  virtualScrollerBucket,
  virtualScrollerHangulLabels,
  virtualScrollerIndexStrategy,
  virtualScrollerKanaRows,
} from './virtual-scroller-index.js';
import { VirtualScrollerInteractionState } from './virtual-scroller-interaction-state.js';
import type { WarVirtualScrollerRow } from './virtual-scroller-groups.js';
import type {
  WarVirtualScrollerTemplateResult,
  WarVirtualScrollerRange,
} from './virtual-scroller-api-types.js';

/** The text an item is filed under in the index rail. */
function getVirtualScrollerRailText(
  item: unknown,
  getItemText: ((item: unknown, index: number) => string) | null,
): string {
  return (
    getItemText?.(item, 0) ??
    (typeof item === 'string'
      ? item
      : String((item as { name?: unknown } | null)?.name ?? item))
  );
}

/** Cell content, translated text and announcements. */
export abstract class VirtualScrollerMessages extends VirtualScrollerInteractionState {
  protected unloaded(i: number): boolean {
    return !!this.fetchRange && !this.src.hasRow(i);
  }

  protected content(
    i: number,
    fast: boolean,
  ): WarVirtualScrollerTemplateResult | string {
    if (this.fetchRange && !this.src.hasRow(i)) {
      if (this.src.statusOf(i) === 'error') {
        const retry = () => this.src.retryFailed();
        return (
          this.renderError?.({ index: i, retry }) ??
          html`<span>${this.t('failed')}</span>
            <button type="button" @click=${retry}>${this.t('retry')}</button>`
        );
      }
      return this.skeleton
        ? html`<span
            class="skeleton"
            part="placeholder"
            aria-hidden="true"
          ></span>`
        : (this.renderPlaceholder?.({ index: i }) ?? `Loading ${i + 1}`);
    }
    if (fast) return this.renderPlaceholder?.({ index: i }) ?? '';
    const row = this.rows?.[i];
    if (row?.kind === 'header') return this.headerContent(row, false);
    if (row?.kind === 'footer') return this.footerContent(row);
    if (row && this.tree) return this.nodeContent(row, i);
    if (this.itemTemplate)
      return this.itemTemplate({
        item: this.itemAt(i),
        index: i,
        isFocused: this.focusAt === i && this.focusKey !== undefined,
        isSelected: this.isSelected(this.keyOf(i)),
        isScrolling: this.scrolling || this.flagScrolling,
      });
    return this.renderItem
      ? this.renderItem(this.itemAt(i), row?.source ?? i)
      : this.defaultText(i);
  }

  protected t(
    key: string,
    values: Record<string, string | number> = {},
  ): string {
    let text = virtualScrollerText(
      this.language,
      key,
      values,
      this.messages,
      this.numberingSystem,
    );
    if (this.stressMode !== 'off') {
      text = `[${text}${'~'.repeat(Math.ceil((text.length * this.stressFactor) / 100))}]`;
      if (!this.messages?.[key] && this.language.slice(0, 2) === 'en')
        this.i18nWarn('fallback', `"${key}" comes from the English default`);
    }
    return text;
  }

  protected indexSource(items: unknown[]): unknown[] {
    if (!this.autoIndex || !this.indexOrder.size || !this.groupBy) return items;
    const by = this.groupBy as (item: unknown, index: number) => unknown;
    const collator =
      this.collator ??
      new Intl.Collator(this.language, { sensitivity: 'base' });
    const text = (item: unknown) =>
      this.getItemText?.(item, 0) ??
      (typeof item === 'string'
        ? item
        : String((item as { name?: unknown } | null)?.name ?? item));
    const rank = (item: unknown) =>
      this.indexOrder.get(String(by(item, 0))) ?? this.indexOrder.size;
    return [...items].sort(
      (a, b) => rank(a) - rank(b) || collator.compare(text(a), text(b)),
    );
  }

  protected positionText(range: WarVirtualScrollerRange): string {
    const first = this.pageBase + range.visibleStart + 1;
    const last = this.pageBase + range.visibleEnd;
    const total = this.knownTotal() ?? this.totalItems;
    return (
      this.formatPosition?.(first, last, total) ??
      this.t('indicator', { first, total })
    );
  }

  protected applyIndexRail(): void {
    const strategy = this.indexRailStrategy;
    const alphabet = this.indexRailAlphabet;
    if (!strategy && !alphabet) {
      if (this.autoIndex) {
        this.autoIndex = false;
        this.groupBy = null;
        this.indexLabels = null;
      }
      return;
    }
    const lang = this.language;
    const other = this.indexRailOther;
    const text = (item: unknown): string =>
      getVirtualScrollerRailText(item, this.getItemText);
    let labels: string[];
    if (strategy) {
      const run =
        typeof strategy === 'function'
          ? strategy
          : virtualScrollerIndexStrategy(strategy);
      this.groupBy = (item) => {
        const r = run?.(item, text(item)) ?? other;
        return typeof r === 'string' ? r : r.label;
      };
      labels =
        strategy === 'hangul-initial'
          ? [...virtualScrollerHangulLabels, other]
          : strategy === 'kana-row'
            ? [...virtualScrollerKanaRows, other]
            : [];
    } else {
      const letters =
        alphabet === 'auto' || !alphabet
          ? virtualScrollerAlphabet(lang)
          : alphabet;
      const collator =
        this.collator ?? new Intl.Collator(lang, { sensitivity: 'base' });
      this.groupBy = (item) =>
        virtualScrollerBucket(text(item), letters, collator, other);
      labels = [...letters, other];
    }
    this.indexOrder = new Map(labels.map((l, i) => [l, i]));
    this.indexLabels = labels.length ? labels : null;
    this.indexRail = true;
    this.groupSort = 'none';
    this.autoIndex = true;
  }

  protected i18nWarn(code: string, message: string): void {
    if (this.stressMode === 'off' || this.i18nSeen.has(code + message)) return;
    this.i18nSeen.add(code + message);
    this.send('i18nwarning', { code, message });
  }

  protected override speak(
    message: string,
    level: 'minimal' | 'normal' | 'verbose' = 'normal',
  ): void {
    const order = ['off', 'minimal', 'normal', 'verbose'];
    if (
      !this.announce ||
      this.disableAnnouncements ||
      order.indexOf(this.announceLevel) < order.indexOf(level)
    )
      return;
    this.voice(message, false, 0);
  }

  /** Sends your own message to the live region; errors can be assertive. */
  announceMessage(message: string, assertive = false): void {
    if (!this.disableAnnouncements) this.voice(message, assertive, 0);
  }

  protected voice(message: string, assertive: boolean, wait: number): void {
    const flush = () => {
      this.liveTimer = undefined;
      this.send('announce', {
        message,
        politeness: assertive ? 'assertive' : 'polite',
      });
      const el = this.renderRoot?.querySelector<HTMLElement>(
        assertive ? '[data-live="assertive"]' : '[data-live="polite"]',
      );
      if (!el) return;
      if (el.textContent === message) {
        el.textContent = '';
        queueMicrotask(() => (el.textContent = message));
      } else el.textContent = message;
    };
    if (!assertive) clearTimeout(this.liveTimer);
    if (assertive || wait <= 0) flush();
    else this.liveTimer = setTimeout(flush, wait);
  }

  protected abstract footerContent(
    row: WarVirtualScrollerRow,
  ): WarVirtualScrollerTemplateResult | string;
  protected abstract nodeContent(
    row: WarVirtualScrollerRow,
    i: number,
  ): WarVirtualScrollerTemplateResult | string;
}
