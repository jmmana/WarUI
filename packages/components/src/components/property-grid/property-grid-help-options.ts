/** The options of descriptions, help and their accessibility. */
import { PropertyGridRestoreOptions } from './property-grid-restore-options.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type {
  WarPropertyDescriptionA11y,
  WarPropertyDescriptionPanel,
  WarPropertyHelpKeyboard,
} from './description-types.js';
import type {
  WarPropertyHelp,
  WarPropertyInfoTooltip,
} from './help-types.js';

export abstract class PropertyGridHelpOptions extends PropertyGridRestoreOptions {
  /** `false` takes the description panel away; so does `hideDescription`. */
  declare showHelpPanel: boolean | undefined;
  declare helpPanelPosition: 'bottom' | 'right' | undefined;
  /** Draws a description instead of the built-in formats. */
  declare descriptionRenderer:
    | ((description: string, descriptor: WarPropertyDescriptor) => unknown)
    | undefined;
  /** Shows the description of a row in a tooltip. */
  declare showDescriptionTooltips: boolean | undefined;
  /** Texts, heading level and visibility of the description panel. */
  declare descriptionPanel: WarPropertyDescriptionPanel | undefined;
  /** Formats, sanitizing and links of the help texts. */
  declare help: WarPropertyHelp | undefined;
  /** An info button on the rows that have something to say. */
  declare infoTooltip: WarPropertyInfoTooltip | undefined;
  /** Keys that reach the help. */
  declare keyboard: WarPropertyHelpKeyboard | undefined;
  /** How descriptions reach screen readers. */
  declare a11y: WarPropertyDescriptionA11y | undefined;
}
