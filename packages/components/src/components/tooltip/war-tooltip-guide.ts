import type { PropertyDeclarations } from 'lit';
import { registerMessages } from '../../base/messages.js';
import { en as tooltipGuideEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-guide';
import { WarElement } from '../../base/war-element.js';
import { tooltipGuideStyles } from './tooltip-guide-styles.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { getTooltipGuideInternals } from './tooltip-guide-internals.js';
import { defineWarElement } from '../../base/registration.js';
import { TooltipGuidePropertiesBase } from './tooltip-guide-base-properties.js';


registerMessages('tooltip-guide', 'en', tooltipGuideEnglish);

/**
 * Guided help companion for WarTooltip. Passive nudges and interactive guide
 * controls use different accessibility roles.
 * @tag war-tooltip-guide
 * @slot - Default anchor when a target is not supplied.
 * @csspart beacon - Focusable hotspot.
 * @csspart panel - Tooltip or nonmodal guide panel.
 * @csspart actions - Guide controls.
 * @csspart spotlight - Decorative spotlight.
 * @csspart banner - Shared help-mode banner and exit.
 * @cssprop --war-tooltip-guide-scrim - Spotlight fill.
 * @fires {CustomEvent<{cause:string;step:number}>} war-guide-show - An accepted guide displays.
 * @fires {CustomEvent<{cause:string;step:number}>} war-guide-hide - A guide closes.
 * @fires {CustomEvent<{step:number;total:number}>} war-guide-step - A sequence advances.
 * @fires {CustomEvent<{helpful:boolean;step:number;id:string}>} war-guide-feedback - Local feedback for the owner.
 * @fires {CustomEvent<{enabled:boolean}>} war-guide-help-mode - Shared help mode changes.
 */
export class WarTooltipGuide extends TooltipGuidePropertiesBase {
  static override properties: PropertyDeclarations = { ...TooltipGuidePropertiesBase.properties };


  static override styles = [WarElement.styles, ...tooltipGuideStyles];


  #localize = new LocalizeController(this);


  constructor() {
    super();
    getTooltipGuideInternals(this).setLocalize(this.#localize);
  }
}


defineWarElement('tooltip-guide', WarTooltipGuide);


declare global {
  interface HTMLElementTagNameMap {
    'war-tooltip-guide': WarTooltipGuide;
  }
}
