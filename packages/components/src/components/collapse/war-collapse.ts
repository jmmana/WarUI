import { CollapseProperties1 } from './collapse-properties-1.js';
import { CollapseProperties2 } from './collapse-properties-2.js';
import { CollapseProperties3 } from './collapse-properties-3.js';
import { CollapseProperties4 } from './collapse-properties-4.js';
import { defineWarElement } from '../../base/registration.js';
import { collapseStyles } from './collapse-styles.js';
import { type WarCollapseFeatureState } from './reliability.js';
import { createTheme, exportCollapseTokens, type WarCollapseBrandInput, type WarCollapseBrandTheme } from './collapse-theme.js';
import { WarElement } from '../../base/war-element.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { en as collapseEnglish } from '@warlockcode/warui-core/i18n/messages/collapse';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarCollapseKey, WarCollapseToggleDetail } from './collapse-types.js';
import { KEYMAP } from './collapse-constants.js';
import { COLLAPSE_LAYOUT_STYLES } from './collapse-styles-layout.js';
import { COLLAPSE_STATES_STYLES } from './collapse-styles-states.js';

export type { WarCollapseTheme, WarCollapseDensity, WarCollapsePalette, WarCollapseAnimation, WarCollapseSource, WarCollapseAnnounceLevel, WarCollapseTextAlternative, WarCollapseMotion, WarCollapseSize, WarCollapseKey, WarCollapseItemState, WarCollapseAlternative, WarCollapseToggleDetail } from './collapse-types.js';

registerMessages('collapse', 'en', collapseEnglish);

export type { WarCollapsePseudo } from './collapse-locale.js';

/**
 * Disclosure panel with a native trigger and optional animated content.
 * @tag war-collapse
 * @slot - Panel content.
 * @slot header - Supplemental header markup, composed separately from the trigger.
 * @slot actions - Independent controls at the logical end of the header.
 * @slot open-icon - Decorative icon when expanded.
 * @slot close-icon - Decorative icon when collapsed.
 * @slot loading-icon - Decorative icon while loading.
 * @slot loading - Placeholder while the panel content is loading.
 * @slot label - Trigger label. Avoid interactive descendants.
 * @slot empty - Empty panel message.
 * @csspart header - Header surface.
 * @csspart icon - Disclosure indicator.
 * @csspart trigger - Native disclosure button.
 * @csspart header - Header row.
 * @csspart title - Header title.
 * @csspart subtitle - Supporting text.
 * @csspart icon - Decorative disclosure indicator.
 * @csspart actions - Header actions container.
 * @csspart status - Text status badge.
 * @csspart progress - Progress indicator container.
 * @csspart panel - Controlled panel.
 * @csspart content - Inner content container.
 * @csspart tooltip - Hover and focus details.
 * @csspart description - Visually hidden description linked to the trigger.
 * @csspart alternative - Text alternative of the panel state.
 * @csspart live - Single polite live region.
 * @csspart label - Isolated trigger label.
 * @csspart meta - Formatted amount and date.
 * @csspart indicator - Open and closed indicator.
 * @csspart pseudo - Marker of the pseudo-locale test mode.
 * @attr {string} announce-level - `off | brief | verbose`; how much is announced.
 * @attr {string} text-alternative - `none | visible | assistive`.
 * @attr {string} motion - `auto | reduce | full`; auto follows the system preference.
 * @attr {string} size - `sm | md | lg`.
 * @attr {boolean} touch-targets - Guarantee a 44px minimum trigger size.
 * @attr {boolean} key-help - Add the key map to the trigger description.
 * @attr {string} tooltip - Details shown on hover and focus.
 * @attr {boolean} header-tooltip - Show full header text and hints when no tooltip text is specified.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus. Defaults to true.
 * @attr {number} item-position - 1-based position inside a set.
 * @attr {number} item-count - Size of the set.
 * @attr {string} locale - Language and formats of this element; defaults to the page language.
 * @attr {string} format-locale - Locale for numbers and dates when it differs from the language.
 * @attr {string} numbering-system - Digits to display, such as `arab` or `deva`.
 * @attr {string} amount - Number shown next to the label; digits of any system are accepted.
 * @attr {string} currency - ISO 4217 code that formats the amount as money.
 * @attr {string} unit - Intl unit, such as `kilometer`, that formats the amount.
 * @attr {string} unit-system - `metric | imperial`; converts known units.
 * @attr {string} date - Timestamp or ISO date shown next to the label.
 * @attr {boolean} relative-date - Show the date relative to now.
 * @attr {string} calendar - Calendar of the date, such as `islamic` or `buddhist`.
 * @attr {string} time-zone - IANA time zone of the date.
 * @attr {string} bidi - `auto | ltr | rtl`; direction of the isolated label.
 * @attr {boolean} isolate - Isolate the label from the surrounding direction. Defaults to true.
 * @attr {number} max-label-length - Shorten longer labels in the middle; the full name stays accessible.
 * @attr {boolean} abbreviate - Use initials instead of middle truncation.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; layout test mode.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`.
 * @attr {number} line-height - Line height; 0 picks one that fits the script.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-before-toggle - Cancelable user or method request.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle-request - State request in controlled mode.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle - Completed change following motion.
 * @fires {CustomEvent<{ key: string, action: string }>} war-key - A documented key was handled.
 * @fires {CustomEvent<{ summary: string }>} war-change-summary - A change summary was produced.
 * @fires {CustomEvent<{ key: string, move: 'previous' | 'next' }>} war-navigate - An arrow key asked to move to the previous or next item; horizontal arrows mirror in right-to-left text.
 * @fires {CustomEvent<{ locale: string, previous: string, direction: 'ltr' | 'rtl' }>} war-locale-change - The language or writing direction changed.
 * @cssproperty --war-collapse-fill - Trigger background.
 * @cssproperty --war-collapse-text - Trigger foreground.
 * @cssproperty --war-collapse-stroke - Trigger border color.
 * @cssproperty --war-collapse-panel-fill - Panel background.
 * @cssproperty --war-collapse-panel-text - Panel foreground.
 * @cssproperty --war-collapse-radius - Trigger corner radius.
 * @cssproperty --war-collapse-border-width - Trigger border width.
 * @cssproperty --war-collapse-padding - Trigger padding.
 * @cssproperty --war-collapse-content-padding - Panel padding.
 * @cssproperty --war-collapse-gap - Gap in the trigger.
 * @cssproperty --war-collapse-target-size - Minimum trigger height, bounded to at least 2.75rem.
 * @cssproperty --war-collapse-elevation - Trigger shadow.
 * @cssproperty --war-collapse-font-family - Text font family.
 * @cssproperty --war-collapse-font-size - Text font size before fontScale.
 * @cssproperty --war-collapse-font-numeric - Numeric figure style.
 * @cssproperty --war-collapse-label-weight - Trigger label weight.
 * @cssproperty --war-collapse-line-height - Text line height.
 * @cssproperty --war-collapse-focus-width - Trigger focus outline width.
 * @cssproperty --war-collapse-focus-color - Trigger focus outline color.
 * @cssproperty --war-collapse-focus-offset - Trigger focus outline offset.
 * @cssproperty --war-collapse-palette-accent - Leading edge color.
 * @cssproperty --war-collapse-palette-width - Leading edge width.
 * @fires war-collapse-change - Completed state with the panel ID.
 * @fires war-collapse-interaction - Plain local interaction details.
 */
export class WarCollapse extends CollapseProperties4 {

  /** Loaded when `persistKey` is set; `collapse/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: undefined },
      load: () => import('./features/persist.js'),
    },
    options: {
      props: {
        tooltip: '',
        headerTooltip: false,
        trigger: 'click',
        openOnFocus: false,
        closeOnOutside: false,
        openOnHash: false,
        hashSync: undefined,
        autoToggle: false,
        contentProvider: undefined,
      },
      load: () => import('./features/options.js'),
    },
  });
  static override properties = {
    ...CollapseProperties1.properties,
    ...CollapseProperties2.properties,
    ...CollapseProperties3.properties,
    ...CollapseProperties4.properties,
  };

  static override styles = [
    WarElement.styles,
    forcedColors,
    reducedMotion,
    COLLAPSE_LAYOUT_STYLES,
    COLLAPSE_STATES_STYLES,
    collapseStyles,
  ];

  /** Every key the component handles, for help screens. */
  static readonly keymap: readonly WarCollapseKey[] = KEYMAP;

  /** Theme tokens generated from a few brand values; see `createTheme()`. */
  static createTheme(input: WarCollapseBrandInput): WarCollapseBrandTheme {
    return createTheme(input);
  }

  /** Every token with its default, as plain text for design tools. */
  static exportTokens(): string {
    return exportCollapseTokens();
  }
}

defineWarElement('collapse', WarCollapse);

declare global {
  interface HTMLElementTagNameMap {
    'war-collapse': WarCollapse;
  }
  interface HTMLElementEventMap {
    'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-key': CustomEvent<{ key: string; action: string }>;
    'war-change-summary': CustomEvent<{ summary: string }>;
    'war-navigate': CustomEvent<{ key: string; move: 'previous' | 'next' }>;
    'war-locale-change': CustomEvent<{
      locale: string;
      previous: string;
      direction: 'ltr' | 'rtl';
    }>;
    'war-collapse-change': CustomEvent<
      WarCollapseToggleDetail & { id: string }
    >;
    'war-collapse-interaction': CustomEvent<
      Pick<WarCollapseToggleDetail, 'open' | 'source'>
    >;
    'war-collapse-error': CustomEvent<{
      error: unknown;
      attempt: number;
      message: string;
    }>;
    'war-resize': CustomEvent<{
      width: number;
      height: number;
      compact: boolean;
    }>;
    'war-feature-state': CustomEvent<{
      feature: string;
      state: WarCollapseFeatureState;
    }>;
  }
}
