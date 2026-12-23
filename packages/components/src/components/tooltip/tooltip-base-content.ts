import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { CollapseText } from '../collapse/collapse-locale.js';
import { updateData, applyDestroy, getPosition, getStats, applyFeedback, loadContent, applyRetry, getDescription, getKeymap, getKeyboardAlternatives } from './tooltip-content-loading.js';
import { type TooltipHost } from './tooltip-host.js';
import { type WarTooltipPositionDetail } from './tooltip-integration.js';
import { type WarTooltipStats } from './tooltip-types.js';
import { type WarTooltipDescription, type WarTooltipKey, type WarTooltipKeyboardAlternative, type WarTooltipItem } from './tooltip-accessibility.js';
import { getGroupItem, focusTarget, getChangeDescription } from './tooltip-announcements.js';
import { render, updated } from './tooltip-rendering.js';
import { type PropertyValues } from 'lit';
import { getTooltipInternals } from './tooltip-internals.js';
import { TOOLTIP_PSEUDO, validLocale } from './tooltip-locale.js';
import { getCurrentDirection } from './tooltip-value-text.js';
import { getExplicitDirection, setMessages, formatMessage, handlePluralCategory, handleSortLabels, handleArrowMove } from './tooltip-text-formatting.js';
import { WarElement } from '../../base/war-element.js';
import { getTooltipElement, getTooltipHost } from './tooltip-host.js';
import type { WarTooltip } from './war-tooltip.js';

/** Holds the content loading, announcements, accessibility, text formatting and locale behavior of the tooltip. */
export class TooltipContentBase extends WarElement {
  private readonly catalog = new Messages();

  /** Translator for the tooltip texts in the element's locale. */
  private readonly localize = new CollapseText(getTooltipElement(this), getTooltipHost(this).catalog, () => ({
    numberingSystem: getTooltipHost(this).numberingSystem,
    pseudo: getTooltipHost(this).pseudoLocale,
  }));

  /**
   * Applies changes to `content`, `value`, `title`, `type`, `unit`, `loading`,
   * `context` or `chartPoints` on the next frame. Unchanged values are skipped
   * and a burst collapses into one render. Returns how many values differ.
   */
  updateData(patch: Partial< Pick< WarTooltip, | 'content' | 'value' | 'title' | 'type' | 'unit' | 'loading' | 'context' | 'chartPoints' > >,): number { return updateData((this as unknown as TooltipHost), patch); }

  /** Releases every listener, timer and observer, then detaches. Append it to reuse it. */
  destroy(): void { applyDestroy((this as unknown as TooltipHost)); }

  /** Repositions and returns the last completed measurement, if one exists. */
  position(): WarTooltipPositionDetail | null { return getPosition((this as unknown as TooltipHost)); }

  /** Usage recorded in this tooltip instance. */
  getStats(): WarTooltipStats { return getStats((this as unknown as TooltipHost)); }

  /** Shows and announces action feedback near the trigger. */
  showFeedback(message = this.localize.message('tooltipFeedbackCopied'),): boolean { return applyFeedback((this as unknown as TooltipHost), message); }

  /** Load dynamic content with cancellation, in-instance caching, and recoverable errors. */
  async loadContent(loader?: (signal: AbortSignal) => Promise<string>,): Promise<string> { return loadContent((this as unknown as TooltipHost), loader); }

  /** Repeats the most recent async content load after an error. */
  async retry(): Promise<boolean> { return applyRetry((this as unknown as TooltipHost)); }

  /** Computed role, name and description of the trigger and the tip. */
  describe(): WarTooltipDescription { return getDescription((this as unknown as TooltipHost)); }

  /** Every key the tooltip reacts to, with a localized description. */
  get keymap(): readonly WarTooltipKey[] { return getKeymap((this as unknown as TooltipHost)); }

  /** The keyboard path of every pointer-only way to open the tooltip. */
  get keyboardAlternatives(): readonly WarTooltipKeyboardAlternative[] { return getKeyboardAlternatives((this as unknown as TooltipHost)); }

  /** Name, value, position and state of this tip among its group. */
  item(): WarTooltipItem { return getGroupItem((this as unknown as TooltipHost)); }

  /** Moves focus to the trigger without opening anything by itself. */
  focusTarget(options?: FocusOptions): void { focusTarget((this as unknown as TooltipHost), options); }

  /** Summarises what changed since the previous call and speaks it politely. */
  describeChanges(): string { return getChangeDescription((this as unknown as TooltipHost)); }

  override render() { return render((this as unknown as TooltipHost)); }

  /** Starts render timing and updates the tooltip state before an update. */
  protected override willUpdate(changes: PropertyValues<WarTooltip>): void {
    const host = getTooltipHost(this);
    const internals = getTooltipInternals(getTooltipElement(this));
    super.willUpdate(changes);
    internals.rel.beginRender();
    if (changes.has('pseudoLocale'))
      host.pseudoLocale = TOOLTIP_PSEUDO.includes(host.pseudoLocale)
        ? host.pseudoLocale
        : 'off';
    if (changes.has('messages'))
      for (const [language, catalog] of Object.entries(host.messages ?? {}))
        host.catalog.register(language, catalog);
    if (changes.has('locale')) {
      const locale = validLocale(host.locale);
      if (locale) {
        this.setAttribute('lang', locale);
        internals.langOwned = true;
      } else if (internals.langOwned) {
        this.removeAttribute('lang');
        internals.langOwned = false;
      }
      this.localize.refresh();
    }
  }

  /** Syncs provider, pattern, panel and reliability state after an update. */
  protected override updated(changes: PropertyValues<WarTooltip>): void { updated((this as unknown as TooltipHost), changes); }

  /** Direction of the text: pseudo mirror, `dir`, the locale, an ancestor or the page. */
  currentDirection(): 'ltr' | 'rtl' { return getCurrentDirection((this as unknown as TooltipHost)); }

  /** Direction for placement: set by the author or the locale, else the computed style. */
  directionHint(): 'ltr' | 'rtl' | undefined { return getExplicitDirection((this as unknown as TooltipHost)); }

  /** Replaces or adds messages for a language; returns the invalid keys with their problems. */
  setMessages(locale: string, catalog: Readonly<Record<string, unknown>>,): Record<string, string[]> { return setMessages((this as unknown as TooltipHost), locale, catalog); }

  /** Formats a message of the catalog (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string { return formatMessage((this as unknown as TooltipHost), key, values); }

  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule { return handlePluralCategory((this as unknown as TooltipHost), count); }

  /** Sorts labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] { return handleSortLabels((this as unknown as TooltipHost), labels); }

  /** Move for an arrow key in the current direction: horizontal arrows mirror in right-to-left text. */
  arrowMove(key: string): 'previous' | 'next' | undefined { return handleArrowMove((this as unknown as TooltipHost), key); }
}
