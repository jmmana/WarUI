import type {
  CardTokenReport,
  WarCardDensity,
  BrandOptions,
  CardTokenInfo,
} from './card-theme.js';
import { syncTheme, effectiveDensity, syncOwnTokens, applyBrandTokens, controlMode, hydrated, expand, collapse, toggleExpanded, setExpanded, applyExpanded, syncQueued } from './card-theme-expansion.js';
import { getCardHost } from './card-host.js';
import { validationMessages, validationMessage, refreshValidation, clearBrandTokens, tokenReport, inspectTokens } from './card-theme-expansion.js';
import type { WarCard } from './war-card.js';
import { CardReliabilityStateBase } from './card-base-reliability-state.js';

/** Holds the theme, density, brand token, expansion and validation message handling of the card. */
export class CardThemeTokensBase extends CardReliabilityStateBase {
  protected unwatchTheme: (() => void) | undefined;

  protected unwatchConfig: (() => void) | undefined;

  protected themeApplied = false;

  protected brand: Map<string, string> = new Map();

  protected mapped: Map<string, string> = new Map();

  protected written = new Set<string>();

  protected brandResult: CardTokenReport | undefined;

  protected mapResult: CardTokenReport | undefined;

  /**
   * Maps `theme` onto the WarUI tokens of this card by setting
   * `data-war-theme` on the host. It only touches that attribute, so a
   * scheme switch repaints without rendering or layout work.
   */
  protected syncTheme(): void {
    syncTheme(getCardHost(this));
  }

  protected get effectiveDensity(): WarCardDensity {
    return effectiveDensity(getCardHost(this));
  }

  /** Writes the token map and the brand package (the package wins) onto the host and removes what is no longer set. */
  protected syncOwnTokens(): void {
    syncOwnTokens(getCardHost(this));
  }

  /**
   * Applies a token package (`{ background: '#123', '--war-card-radius': '12px' }`)
   * in one call. Unknown or unsafe entries are refused, tokens missing from the
   * package fall back to the defaults, and a package whose foreground and
   * background fail `minContrast` (default 4.5) is refused unless
   * `allowLowContrast` is set. A new package replaces the previous one.
   */
  applyBrandTokens(
    tokens: Record<string, string> | null | undefined,
    options?: BrandOptions,
  ): CardTokenReport {
    return applyBrandTokens(getCardHost(this), tokens, options);
  }

  /** How `expanded` is owned: `controlled` (the application, see `controlled`) or `uncontrolled` (the card). */
  get controlMode(): 'controlled' | 'uncontrolled' {
    return controlMode(getCardHost(this));
  }

  /** Whether the first client render has finished (the server markup was adopted). */
  get hydrated(): boolean {
    return hydrated(getCardHost(this));
  }

  /** Opens the body of a collapsible card, in either control mode. Fires `war-expand-change` when the state changes. */
  expand(options: { immediate?: boolean } = {}): void {
    expand(getCardHost(this), options);
  }

  /** Closes the body of a collapsible card, in either control mode. Fires `war-expand-change` when the state changes. */
  collapse(): void {
    collapse(getCardHost(this));
  }

  /** Flips the body of a collapsible card and returns the new state. */
  toggleExpanded(): boolean {
    return toggleExpanded(getCardHost(this));
  }

  /**
   * Asks for `expanded`. While `WarCard.maxConcurrentExpand` slots are taken an
   * expand waits in the queue (collapsing a queued card removes it);
   * `immediate` skips the queue.
   */
  protected setExpanded(next: boolean, immediate = false): void {
    setExpanded(getCardHost(this), next, immediate);
  }

  protected applyExpanded(next: boolean, since?: number): void {
    applyExpanded(getCardHost(this), next, since);
  }

  protected syncQueued(): void {
    syncQueued(getCardHost(this));
  }

  /** Messages shown by a validation card: those of the linked controls, then `validationErrors`. */
  get validationMessages(): string[] {
    return validationMessages(getCardHost(this));
  }

  /** The messages as one text; empty when valid (like the native `validationMessage`). */
  get validationMessage(): string {
    return validationMessage(getCardHost(this));
  }

  /** Reads the linked controls again and shows their messages, for example after a library validated them. */
  refreshValidation(): void {
    refreshValidation(getCardHost(this));
  }

  /** Removes the brand package; every token falls back to its default. */
  clearBrandTokens(): void {
    clearBrandTokens(getCardHost(this));
  }

  /** Outcome of the last `applyBrandTokens()` and of the current `tokenMap`. */
  get tokenReport(): {
    brand: CardTokenReport | undefined;
    map: CardTokenReport | undefined;
  } {
    return tokenReport(getCardHost(this));
  }

  /**
   * Development helper: every recognised token with its description, the CSS
   * property it controls and its computed value on this card. Returns an empty
   * list when `WarCard.inspectorEnabled` is `false`.
   */
  inspectTokens(): CardTokenInfo[] {
    return inspectTokens(getCardHost(this));
  }
}
