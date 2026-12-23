import { ButtonGroupLayoutPropertiesBase } from './button-group-base-layout-properties.js';
import { ButtonGroupSelectionPropertiesBase } from './button-group-base-selection-properties.js';
import { ButtonGroupActionPropertiesBase } from './button-group-base-action-properties.js';
import { ButtonGroupLocalePropertiesBase } from './button-group-base-locale-properties.js';
import { ButtonGroupMenuPropertiesBase } from './button-group-base-menu-properties.js';
import { ButtonGroupThemePropertiesBase } from './button-group-base-theme-properties.js';
import { ButtonGroupPerformancePropertiesBase } from './button-group-base-performance-properties.js';

/** Reactive property table of the button group: the literal tables of the property base classes, in chain order. */
export const BUTTON_GROUP_PROPERTIES = {
  ...ButtonGroupLayoutPropertiesBase.properties,
  ...ButtonGroupSelectionPropertiesBase.properties,
  ...ButtonGroupActionPropertiesBase.properties,
  ...ButtonGroupLocalePropertiesBase.properties,
  ...ButtonGroupMenuPropertiesBase.properties,
  ...ButtonGroupThemePropertiesBase.properties,
  ...ButtonGroupPerformancePropertiesBase.properties,
};
