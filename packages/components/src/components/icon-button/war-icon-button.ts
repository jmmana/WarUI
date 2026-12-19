import { IconButtonContentPropertiesBase } from './icon-button-base-content-properties.js';
import { IconButtonBehaviourPropertiesBase } from './icon-button-base-behaviour-properties.js';
import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';
import { en as iconButtonEnglish } from '@warlockcode/warui-core/i18n/messages/icon-button';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarIconState, WarIconErrorReason, WarIconButtonErrorDetail } from './icon-button-types.js';
import { ICON_BUTTON_LAYOUT_STYLES } from './icon-button-styles-layout.js';
import { ICON_BUTTON_VARIANTS_STYLES } from './icon-button-styles-variants.js';
import { ICON_BUTTON_OVERLAYS_STYLES } from './icon-button-styles-overlays.js';

export type { WarIconButtonSize, WarIconButtonLabelPosition, WarIconButtonMirror, WarIconButtonAnimation, WarIconButtonType, WarIconState, WarIconErrorReason, WarIconButtonErrorDetail } from './icon-button-types.js';
export { WAR_MIRRORED_ICONS, WAR_ICON_ANIMATIONS, parseIconSize, parseIconColor, safeBackground } from './icon-button-constants.js';

registerMessages('icon-button', 'en', iconButtonEnglish);

export {
  clearWarIconCache,
  registerWarIconSet,
  registerWarIcons,
  unregisterWarIconSet,
  type WarFontIconSet,
  type WarIconSet,
  type WarSpriteIconSet,
  type WarSvgIconSet,
} from './icon-registry.js';

export { safeHref, safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';

/**
 * Icon-only action: a native button (or link) whose accessible name is `label`.
 * @tag war-icon-button
 * @attr {string} icon - Icon: a name (`heart`, or `set:name`), SVG markup (starts with `<`, sanitised) or a URL (`https:`, relative or `data:image/*`).
 * @attr {string} icon-set - Set used for plain names (`default` holds the built-ins). Font and sprite sets are registered with `registerWarIconSet`.
 * @attr {boolean} filled - Prefer the filled pair (`<name>-filled`); falls back to the outlined icon.
 * @attr {boolean} active - Active/selected state: shows `active-icon`, or the filled pair when none is set.
 * @attr {string} active-icon - Icon for the active state (same forms as `icon`).
 * @attr {boolean} toggle - Click toggles `active` and exposes `aria-pressed`.
 * @attr {string} label - Required accessible name (a development warning is printed when missing).
 * @attr {boolean} show-label - Also show the label as text.
 * @attr {string} label-position - `end` (default), `start`, `top` or `bottom` (logical, follows direction).
 * @attr {number} label-min-width-px - Hide the visible label when the viewport is narrower than this many pixels.
 * @attr {string} icon-size - Custom icon size: number or `px` (8-128), `rem`/`em` (0.5-8). Overrides `size` for the icon.
 * @attr {string} color - Icon colour override: safe CSS colour or tone name. Default is `currentColor`.
 * @attr {WarSize} size - `xs | sm | md | lg | xl`; invalid values fall back to `md`.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {WarShape} shape - `circle | rounded | square | pill`; invalid values fall back to `rounded`.
 * @attr {string} mirror - `auto` (flip directional names in RTL), `always` or `never`.
 * @attr {boolean} lazy - Resolve the icon only once the button is visible, showing a placeholder meanwhile.
 * @attr {string} image - Image URL shown instead of an icon (avatar); `label` is its text alternative.
 * @attr {string} animation - `none | spin | bounce | pulse | shake`, played on icon or `active` changes (never under reduced motion).
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {string} href - Render a link (`http(s):`, `mailto:`, `tel:` or relative only).
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {string} type - `button | submit | reset`.
 * @attr {string} form - ID of the associated form.
 * @attr {string} name - Submitter name.
 * @attr {string} value - Submitter value.
 * @slot - Custom icon (author-owned DOM, such as an inline `<svg>`); takes precedence over `icon`.
 * @fires {CustomEvent<{type:string}>} war-icon-button-click - Cancelable, before activation.
 * @fires {CustomEvent<{active:boolean}>} war-icon-button-toggle - After `toggle` changes `active`.
 * @fires {CustomEvent<{reason:string,icon:string}>} war-icon-button-error - The fallback icon is shown.
 * @attr {string} theme - `light | dark | auto | high-contrast`; `auto` follows the system.
 * @attr {string} palette - `default | sequential | diverging | categorical` colour scale.
 * @attr {number} font-scale - Multiplier for the label and badge text (0.5-3).
 * @attr {string} locale - Locale for formatting and texts (defaults to `lang`). Changing it fires `war-icon-button-localechange`.
 * @attr {string} numbering-system - Digit system such as `arab`, `deva` or `latn`; values stay plain numbers.
 * @attr {string} badge-format - `decimal | compact | percent | currency | unit` for a numeric badge.
 * @attr {string} currency - ISO currency code for `badge-format="currency"`.
 * @attr {string} unit - Unit for `badge-format="unit"` (for example `kilometer`).
 * @attr {string} bidi - `isolate | plaintext | none` text isolation for the label.
 * @attr {boolean} pseudo-locale - Test mode: lengthens text, mirrors layout and marks untranslated strings.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr` for the label.
 * @attr {number} line-height - Label line height multiplier (0.8-4).
 * @fires {CustomEvent<{locale:string,dir:string}>} war-icon-button-localechange - After `locale` changes.
 * @slot tooltip - Custom tooltip content; replaces the `tooltip` text.
 * @slot empty - Shown when the button has neither icon nor label.
 * @csspart base - Native control.
 * @csspart icon - Icon wrapper.
 * @csspart label - Visible label text.
 * @csspart badge - Badge overlay.
 * @csspart tip - Tooltip.
 * @csspart ring - Progress ring.
 * @csspart indicator - Indicator mark.
 * @csspart state - Success or error glyph.
 * @csspart caret - Menu caret.
 * @csspart menu - Menu container.
 * @csspart status - Live status text.
 * @cssprop --war-icon-button-padding - Inner padding (density sets the default).
 * @cssprop --war-icon-button-font-scale - Text scale multiplier.
 * @cssprop --war-icon-button-icon-size - Icon size.
 * @cssprop --war-icon-button-icon-color - Icon colour (also `-hover`, `-active`, `-disabled`).
 * @cssprop --war-icon-button-animation-duration - Animation duration.
 */
export class WarIconButton extends IconButtonBehaviourPropertiesBase {

  static readonly formAssociated = true;

  static development = false;

  /** Loaded when one of their properties is set; `icon-button/full` loads all. */
  static override features = defineFeatures({
    shortcut: {
      props: { shortcut: undefined },
      load: () => import('./features/shortcut.js'),
    },
    responsive: {
      props: { responsive: undefined },
      load: () => import('./features/responsive.js'),
    },
  });
  static override properties = {
    ...IconButtonContentPropertiesBase.properties,
    ...IconButtonBehaviourPropertiesBase.properties,
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    ICON_BUTTON_LAYOUT_STYLES,
    ICON_BUTTON_VARIANTS_STYLES,
    ICON_BUTTON_OVERLAYS_STYLES,
  ];
  constructor() {
    super();
    this.addEventListener('pointerenter', () => this.setFact('hovered', true));
    this.addEventListener('pointerleave', () => this.setFact('hovered', false));
    this.addEventListener('focusin', () => this.setFact('focused', true));
    this.addEventListener('focusout', () => this.setFact('focused', false));
  }
}

defineWarElement('icon-button', WarIconButton);
