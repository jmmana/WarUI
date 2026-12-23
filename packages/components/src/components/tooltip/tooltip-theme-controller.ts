import type { ReactiveController } from 'lit';
import type { BrandTheme, ContrastCheck } from '@warlockcode/warui-themes';
import type { WarTooltip } from './war-tooltip.js';
import { enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { TooltipPaletteReport } from './tooltip-custom-theme.js';
import { featureModule } from '../../base/features.js';
import type * as Theming from './features/theming.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import { tokensToCss } from '../copy-button/copy-theming.js';
import { applyThemeSheet } from './tooltip-theme.js';
import { type WarTooltipScheme, TOOLTIP_DENSITIES, resolveRegionDensity, resolveTooltipTheme, parseTooltipTokens, type WarTooltipCssState, TOOLTIP_STATES } from './tooltip-theme-model.js';
import { SELECTED, DISABLED } from './tooltip-theme-styles.js';
import { isTooltipEmpty, getTooltipSlotText, hasTooltipEmptyContent } from './tooltip-theme-slots.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Theme, density, state and token plumbing of `war-tooltip`; it owns no other behaviour. */
export class TooltipThemeController implements ReactiveController {
  #isAttributeOwned = false;
  #scheme: WarTooltipScheme = 'light';
  #sheet = '';
  #clearSheet: (() => void) | undefined;
  #stop: Array<() => void> = [];
  #isHovered = false;
  #isFocused = false;
  #isOpen = false;
  #internals: ElementInternals | undefined;
  #tokens: Record<string, string> = {};
  #brand: BrandTheme | undefined;
  #brandError: string | undefined;

  /** Joins the host as a controller and attaches internals where supported. */
  constructor(private readonly host: WarTooltip) {
    host.addController(this);
    try {
      this.#internals = host.attachInternals();
    } catch {
      this.#internals = undefined;
    }
  }

  /** The scheme the bubble renders in. */
  get scheme(): WarTooltipScheme {
    return this.#scheme;
  }

  /** The density in effect; `normal` follows the page region, then `WarUIConfig`. */
  get density(): 'compact' | 'comfortable' | 'spacious' {
    const own = enumOr(this.host.density, TOOLTIP_DENSITIES, 'normal');
    if (own !== 'normal') return own;
    const config = (WarUIConfig.get() as { density?: unknown }).density;
    return (
      resolveRegionDensity(this.host) ??
      enumOr(
        config,
        ['compact', 'comfortable', 'spacious'] as const,
        'comfortable',
      )
    );
  }

  /** Tokens written by `brand`, `palette`, `colorScale`, `fontScale` and `tokens`. */
  get appliedTokens(): Readonly<Record<string, string>> {
    return this.#tokens;
  }

  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    if (this.#brand)
      return { ok: this.#brand.ok, contrast: this.#brand.contrast };
    return this.#brandError
      ? { ok: false, contrast: [], error: this.#brandError }
      : undefined;
  }

  /** How readable the palette accent is on the page. */
  get paletteReport(): TooltipPaletteReport | undefined {
    const source = this.host.colorScale?.length
      ? this.host.colorScale
      : this.host.palette;
    return source
      ? featureModule<typeof Theming>(this.host, 'theming')?.paletteReport(
          source,
          this.#scheme,
        )
      : undefined;
  }

  /** Watches theme, config and media changes that restyle the tooltip. */
  hostConnected(): void {
    const { host } = this;
    this.#stop.push(
      watchTheme(host.ownerDocument, () => host.requestUpdate()),
      WarUIConfig.subscribe(() => host.requestUpdate()),
    );
    const listen = (type: string, handler: () => void): void => {
      host.addEventListener(type, handler);
      this.#stop.push(() => host.removeEventListener(type, handler));
    };
    listen('pointerenter', () => this.#set('hovered', true));
    listen('pointerleave', () => this.#set('hovered', false));
    listen('focusin', () => this.#set('focused', true));
    listen('focusout', () => this.#set('focused', false));
    listen('war-show', () => this.#set('open', true));
    listen('war-hide', () => this.#set('open', false));
    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(() => this.syncStates());
      observer.observe(host, {
        attributes: true,
        subtree: true,
        childList: true,
        attributeFilter: [
          'disabled',
          'aria-disabled',
          'aria-selected',
          'aria-pressed',
          'aria-checked',
        ],
      });
      this.#stop.push(() => observer.disconnect());
    }
    this.syncTheme();
    this.syncStates();
  }

  hostDisconnected(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#clearSheet?.();
    this.#clearSheet = undefined;
    this.#sheet = '';
    if (this.#isAttributeOwned) {
      this.host.removeAttribute('data-war-theme');
      this.#isAttributeOwned = false;
    }
    this.#isHovered = this.#isFocused = this.#isOpen = false;
  }

  /** Syncs theme attributes and the token sheet before a render. */
  hostUpdate(): void {
    this.syncTheme();
    this.syncSheet();
  }

  /** Syncs the panel and custom states after a render. */
  hostUpdated(): void {
    this.syncPanel();
    this.syncStates();
  }

  #set(name: 'hovered' | 'focused' | 'open', value: boolean): void {
    if (name === 'hovered') this.#isHovered = value;
    else if (name === 'focused') this.#isFocused = value;
    else this.#isOpen = value;
    this.syncStates();
  }

  /** Writes `data-war-theme` only when the tooltip owns the theme; otherwise it stays untouched. */
  syncTheme(): void {
    const { host } = this;
    const prefersDark =
      host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      )?.matches ?? false;
    const resolved = resolveTooltipTheme(
      host,
      host.theme,
      prefersDark,
      this.#isAttributeOwned,
    );
    this.#scheme = resolved.scheme;
    if (resolved.source === 'explicit' || resolved.source === 'bridge') {
      if (host.getAttribute('data-war-theme') !== resolved.scheme)
        host.setAttribute('data-war-theme', resolved.scheme);
      this.#isAttributeOwned = true;
    } else if (this.#isAttributeOwned) {
      host.removeAttribute('data-war-theme');
      this.#isAttributeOwned = false;
    }
  }

  /** Collects the instance tokens and writes them into one adopted style sheet; no inline styles. */
  syncSheet(): void {
    const { host } = this;
    const made = featureModule<typeof Theming>(host, 'theming')?.getThemeTokens(
      host,
      this.#scheme,
    );
    const collected: Record<string, string> = made?.tokens ?? {
      ...parseTooltipTokens(host.tokens),
    };
    this.#brand = made?.brand;
    this.#brandError = made?.error;
    this.#tokens = collected;
    const text = tokensToCss(':host', collected);
    if (text === this.#sheet || !host.shadowRoot) return;
    this.#sheet = text;
    const nonce = host.nonce || host.getAttribute('nonce') || undefined;
    this.#clearSheet = applyThemeSheet(host.shadowRoot, text, nonce);
  }

  /** Mirrors theme, density and style flags onto the bubble, and fixes the trigger line clamp. */
  syncPanel(): void {
    const { host } = this;
    const root = host.renderRoot as ParentNode;
    const panel = root.querySelector<HTMLElement>('[part~="tooltip"]');
    if (panel) {
      panel.setAttribute('data-scheme', this.#scheme);
      panel.toggleAttribute('data-unstyled', host.unstyled === true);
      const empty = panel.querySelector<HTMLElement>('[data-empty]');
      const header = panel.querySelector<HTMLElement>('[data-custom-header]');
      const assigned = (name: string): number =>
        panel
          .querySelector<HTMLSlotElement>(`slot[name=${name}]`)
          ?.assignedNodes({ flatten: true }).length ?? 0;
      if (header) header.hidden = assigned('header') === 0;
      if (empty) empty.hidden = assigned('empty') === 0 || !this.isEmpty();
    }
    host.toggleAttribute('data-palette', Boolean(this.paletteReport));
    const trigger = root.querySelector<HTMLElement>('[part="trigger"]');
    if (trigger) {
      if (host.pattern === 'ellipsis')
        trigger.style.setProperty(
          '--_tip-ellipsis-lines',
          String(Math.max(1, Math.min(20, Math.floor(host.lines || 1)))),
        );
      else trigger.style.removeProperty('--_tip-ellipsis-lines');
    }
  }

  /** Whether the tooltip has no content of its own (the `empty` slot then shows). */
  isEmpty(): boolean {
    return isTooltipEmpty(this.host);
  }

  /** Text of the `header` slot and, when the tooltip is empty, of the `empty` slot. */
  slotText(): string {
    return getTooltipSlotText(this.host);
  }

  /** Whether the `empty` slot has content, so an otherwise empty tooltip may still open. */
  hasEmptyContent(): boolean {
    return hasTooltipEmptyContent(this.host);
  }

  /** Current states in the order of `TOOLTIP_STATES`. */
  get states(): readonly WarTooltipCssState[] {
    const { host } = this;
    const target = host.getState().target ?? host.firstElementChild;
    const active = new Set<WarTooltipCssState>();
    if (this.#isOpen || host.getState().open) active.add('open');
    if (this.#isHovered) active.add('hovered');
    if (this.#isFocused) active.add('focused');
    if (target?.matches?.(SELECTED)) active.add('selected');
    if (target?.matches?.(DISABLED)) active.add('disabled');
    if (host.loading) active.add('loading');
    if (this.isEmpty()) active.add('empty');
    return TOOLTIP_STATES.filter((name) => active.has(name));
  }

  /** Writes `data-state` and the custom states in one pass. */
  syncStates(): void {
    const { host } = this;
    const states = this.states;
    const text = states.join(' ');
    if (text) {
      if (host.getAttribute('data-state') !== text)
        host.setAttribute('data-state', text);
    } else host.removeAttribute('data-state');
    const set = getCustomStates(this.#internals);
    if (!set) return;
    try {
      for (const name of TOOLTIP_STATES)
        if (states.includes(name)) set.add(name);
        else set.delete(name);
    } catch {
      // custom states are not available
    }
  }
}
