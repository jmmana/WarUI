import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { toggleButtonStyles } from './toggle-button-styles.js';
import { defineFeatures } from '../../base/features.js';
export type { WarToggleSource, WarToggleChangeDetail, WarToggleHistoryEntry } from './toggle-button-types.js';
export { WAR_TOGGLE_HISTORY_LIMIT } from './toggle-button-types.js';
import { WarToggleButtonBaseRender } from './toggle-button-base-render.js';

/**
 * Two-state button that exposes `aria-pressed`.
 *
 * Uncontrolled by default: the first state comes from `default-pressed` and
 * user activation flips it. Assigning `pressed` (attribute or property) makes
 * it controlled: user activation only requests the change through
 * `war-input` / `war-change` and the host decides by updating `pressed`;
 * assigning `undefined` to the property returns to uncontrolled mode.
 *
 * Events: user activation (pointer or keyboard) fires cancelable `war-input`
 * and then cancelable `war-change` before the state commits. Programmatic
 * changes (`setPressed`, `toggle`, `press`, `unpress`, `reset`, form reset)
 * fire only a non-cancelable `war-change` with `source: 'programmatic'`
 * after the state changed, and never `war-input`. Writing the `pressed`
 * property or attribute is silent.
 *
 * @tag war-toggle-button
 * @attr {boolean} default-pressed - Initial state of an uncontrolled button.
 * @attr {string} pressed-value - Value while pressed (default `true`).
 * @attr {string} unpressed-value - Value while unpressed (default `false`).
 * @attr {string} name - Form field name.
 * @attr {boolean} submit-when-unpressed - Submit `unpressed-value` while unpressed.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} read-only - Stay focusable, show the state, block user toggling.
 * @attr {boolean} track-history - Record transitions in a bounded buffer.
 * @attr {string} label - Explicit accessible name.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - Fill treatment of the pressed state. Invalid values are ignored.
 * @attr {WarSize} size - Size (`xs | sm | md | lg | xl`, invalid falls back to `md`).
 * @attr {WarShape} shape - Corner treatment. Invalid values are ignored.
 * @slot - Visible label or icon.
 * @slot start - Leading content.
 * @slot end - Trailing content.
 * @slot icon - Icon shown in both states.
 * @slot pressed-icon - Icon shown only while pressed.
 * @slot unpressed-icon - Icon shown only while unpressed.
 * @slot suffix - Trailing content after the label.
 * @attr {string} theme - `auto | light | dark | high-contrast`.
 * @attr {string} variant - `outlined | filled | ghost | soft`.
 * @attr {string} color - `default | primary | success | warning | danger`.
 * @attr {string} align - `center | start | space-between`.
 * @attr {boolean} full-width - Stretch to the container width.
 * @csspart button - Alias of `base`, the native button.
 * @csspart icon - Icon glyph.
 * @csspart badge - Badge.
 * @fires {CustomEvent<{pressed: boolean; previousPressed: boolean; value: string; source: 'pointer' | 'keyboard' | 'programmatic'}>} war-input - Cancelable, on user activation, before the change.
 * @fires {CustomEvent<{pressed: boolean; previousPressed: boolean; value: string; source: 'pointer' | 'keyboard' | 'programmatic'}>} war-change - Cancelable on user activation, otherwise after a programmatic change.
 * @csspart base - Native button.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @cssprop --war-toggle-button-background - Pressed background.
 * @cssprop --war-toggle-button-foreground - Pressed foreground.
 * @cssprop --war-toggle-button-border - Border colour.
 */
export class WarToggleButton extends WarToggleButtonBaseRender {
  static readonly formAssociated = true;

  static override features = defineFeatures({
    badge: {
      props: { badge: undefined, badgeVariant: undefined },
      load: () => import('./features/badge.js'),
    },
    loading: {
      props: { loading: false },
      load: () => import('./features/loading.js'),
    },
    shortcut: {
      props: { shortcut: undefined },
      load: () => import('./features/shortcut.js'),
    },
    history: {
      props: { trackHistory: false },
      load: () => import('./features/history.js'),
    },
    announce: {
      props: {},
      load: () => import('./features/announce.js'),
    },
  });

  static override styles: CSSResultGroup = [WarElement.styles, toggleButtonStyles];

  constructor() {
    super();
  }
}

defineWarElement('toggle-button', WarToggleButton);

/**
 * Registers the toggle button under another tag name; idempotent.
 * @exception sync-public-contract: exported function registerWarToggleButton is public API; apps call it before the page uses the tag.
 */
export function registerWarToggleButton(tagName: string): void {
  if (typeof customElements === 'undefined' || customElements.get(tagName))
    return;
  customElements.define(tagName, class extends WarToggleButton {});
}
