import type { PropertyDeclarations } from 'lit';
import { type WarTooltipStats, type WarTooltipState } from './tooltip-types.js';
import { registerMessages } from '../../base/messages.js';
import { en as tooltipEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip';
import { en as tooltipIntegrationEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-integration';
import { en as tooltipLocaleEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-locale';
import { defineFeatures } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';
import { tooltipLocaleStyles } from './tooltip-locale.js';
import { TOOLTIP_CORE_STYLES } from './tooltip-base-styles.js';
import { tooltipAppearanceStyles } from './tooltip-appearance.js';
import { tooltipThemeStyles } from './tooltip-theme.js';
import { tooltipReliabilityStyles } from './tooltip-reliability.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { defineWarElement } from '../../base/registration.js';
import { TooltipContentPropertiesBase } from './tooltip-base-content-properties.js';
import { TooltipBehaviorPropertiesBase } from './tooltip-base-behavior-properties.js';
import { TooltipThemePropertiesBase } from './tooltip-base-theme-properties.js';
import { TooltipDiagnosticsPropertiesBase } from './tooltip-base-diagnostics-properties.js';


export type { WarTooltipCause, WarTooltipVisibilityDetail, WarTooltipStats, WarTooltipInteractionDetail, WarTooltipState, WarTooltipType, WarTooltipFormat, WarTooltipRule } from './tooltip-types.js';

registerMessages('tooltip', 'en', tooltipEnglish);

registerMessages('tooltip-integration', 'en', tooltipIntegrationEnglish);

registerMessages('tooltip-locale', 'en', tooltipLocaleEnglish);

export type {
  WarTooltipRectangle,
  WarTooltipVirtualAnchor,
} from './tooltip-placement.js';

export type { WarTooltipPoint } from './tooltip-geometry.js';

/**
 * Nonmodal tooltip with pointer, keyboard, touch and programmatic triggers.
 * @tag war-tooltip
 * @slot - Trigger element.
 * @slot content - Plain or rich tooltip content; interactive content requires `interactive`.
 * @slot actions - Labelled actions shown when `interactive` is enabled.
 * @slot icon - Decorative icon replacing the default severity icon.
 * @slot print - Authored text for static print or script-free output.
 * @csspart trigger - Trigger wrapper, optionally keyboard-focusable for a disabled child.
 * @csspart tooltip - Visible tooltip in the component layer.
 * @csspart bubble - Alias of the tooltip surface for styling.
 * @csspart title - Heading for title and severity.
 * @csspart icon - Decorative icon container.
 * @csspart skeleton - Decoratively reserved loading lines.
 * @csspart print-hints - Wrapper of the authored static print content.
 * @csspart arrow - Decorative pointer.
 * @csspart text-alternative - Text form of the trigger and tip, shown or exposed only to assistive technology.
 * @csspart announcer - Polite live region for announcements and change summaries.
 * @cssprop --war-tooltip-focus-color - Focus ring colour of the tip controls.
 * @cssprop --war-tooltip-touch-target - Minimum size of tip controls with comfortable touch targets.
 * @cssprop --war-tooltip-gap - Default gap, any CSS length.
 * @cssprop --war-tooltip-offset - Default cross-axis offset, any CSS length.
 * @cssprop --war-tooltip-background - Tooltip surface colour.
 * @cssprop --war-tooltip-color - Tooltip text colour.
 * @cssprop --war-tooltip-max-width - Tooltip inline-size limit.
 * @cssprop --war-tooltip-font-size - Scalable text size.
 * @cssprop --war-tooltip-padding-block - Block-axis surface padding.
 * @cssprop --war-tooltip-padding-inline - Inline-axis surface padding.
 * @cssprop --war-tooltip-border-color - Surface border and arrow outline.
 * @cssprop --war-tooltip-border-width - Surface border thickness.
 * @cssprop --war-tooltip-radius - Surface corner radius.
 * @cssprop --war-tooltip-shadow - Surface box shadow.
 * @cssprop --war-tooltip-arrow-border-color - Optional arrow outline override.
 * @cssprop --war-tooltip-opacity - Backdrop opacity between 0.92 and 1.
 * @cssprop --war-tooltip-blur - Background blur radius.
 * @cssprop --war-tooltip-z-index - Layer for local and portaled tooltips.
 * @cssprop --war-tooltip-label-height - Minimum height of a compact label.
 * @cssprop --war-tooltip-skeleton-inline-size - Reserved placeholder width.
 * @cssprop --war-tooltip-skeleton-block-size - Reserved placeholder height.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-before-show - Cancelable event before display.
 * @csspart field-help - Focusable help button in the field pattern.
 * @csspart debug - Optional visual placement state.
 * @csspart header - Custom header region (`slot="header"`).
 * @csspart shortcut - Keyboard shortcut hint.
 * @csspart image - Media preview.
 * @csspart content - Tooltip text and `content` slot.
 * @csspart status - Polite loading or status message.
 * @csspart error - Alert shown when async content fails.
 * @csspart more - Show-more button.
 * @csspart actions - Actions region.
 * @csspart empty - Region of the `empty` slot, shown while there is no content.
 * @slot header - Custom header placed above the content; its text joins the description.
 * @slot empty - Shown, and allowed to open the tooltip, while there is no other content.
 * @fires {CustomEvent<{x:number;y:number;placement:string;middleware:readonly string[]}>} war-position - Committed coordinates and middleware.
 * @fires {CustomEvent<{content:string;previous:string}>} war-content-change - Plain accessible content changed.
 * @fires {CustomEvent<{cause:string;opens:number}>} war-interaction - Local usage report when interaction is enabled.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-show - Tooltip shown.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-before-hide - Cancelable event before hiding.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-hide - Tooltip hidden.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-open-request - Controlled state request.
 * @fires {CustomEvent<{locale:string;previous:string;direction:'ltr'|'rtl'}>} war-locale-change - The language or direction changed; state and focus are kept.
 */
export class WarTooltip extends TooltipContentPropertiesBase {
  static override properties: PropertyDeclarations = {
    ...TooltipContentPropertiesBase.properties,
    ...TooltipBehaviorPropertiesBase.properties,
    ...TooltipThemePropertiesBase.properties,
    ...TooltipDiagnosticsPropertiesBase.properties,
  };

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    chart: {
      props: {
        chartPoints: [],
        maxPoints: 10000,
        sampling: 'stride',
        windowing: false,
      },
      load: () => import('./features/chart.js'),
    },
    theming: {
      props: {
        brand: undefined,
        palette: undefined,
        colorScale: null,
        fontScale: undefined,
        tokens: null,
      },
      load: () => import('./features/theming.js'),
    },
  });

  static override styles = [
    WarElement.styles,
    tooltipSurfaceStyles,
    tooltipLocaleStyles,
    TOOLTIP_CORE_STYLES,
    tooltipAppearanceStyles,
    tooltipThemeStyles,
    tooltipReliabilityStyles,
  ];
  constructor() {
    super();
    getTooltipInternals(this);
  }

}


defineWarElement('tooltip', WarTooltip);

declare global {
  interface HTMLElementTagNameMap {
    'war-tooltip': WarTooltip;
  }
}
