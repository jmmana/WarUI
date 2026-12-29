/** The methods of `war-property-grid` for the focused property. */
import { PropertyGridGuardApi } from './guard-api.js';
import type { WarPropertyFocused } from './description-types.js';

export abstract class PropertyGridDescriptionApi extends PropertyGridGuardApi {
  /** The property the user or the app focused last. */
  abstract getFocusedProperty(): WarPropertyFocused | undefined;

  /** Leaves no property focused: the panel shows its placeholder. */
  abstract clearFocus(): Promise<boolean>;

  /** Collapses or expands a collapsible description panel. */
  abstract toggleDescriptionPanel(): Promise<boolean>;

  /** Expands the description panel and moves the focus into it. */
  abstract focusDescriptionPanel(): Promise<boolean>;
}
