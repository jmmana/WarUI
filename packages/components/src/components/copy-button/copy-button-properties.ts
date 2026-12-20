import { CopySourcePropertiesBase } from './copy-button-base-source-properties.js';
import { CopyAppearancePropertiesBase } from './copy-button-base-appearance-properties.js';
import { CopyPerformancePropertiesBase } from './copy-button-base-performance-properties.js';
import { CopyStatusPropertiesBase } from './copy-button-base-status-properties.js';
import { CopyLocalePropertiesBase } from './copy-button-base-locale-properties.js';
import { CopyHookPropertiesBase } from './copy-button-base-hook-properties.js';

/** Reactive property table of the copy button: the literal tables of the property base classes, in chain order. */
export const COPY_BUTTON_PROPERTIES = {
  ...CopySourcePropertiesBase.properties,
  ...CopyAppearancePropertiesBase.properties,
  ...CopyPerformancePropertiesBase.properties,
  ...CopyStatusPropertiesBase.properties,
  ...CopyLocalePropertiesBase.properties,
  ...CopyHookPropertiesBase.properties,
};
