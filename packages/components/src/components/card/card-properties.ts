import { CardInteractionCorePropertiesBase } from './card-base-interaction-core-properties.js';
import { CardContentPropertiesBase } from './card-base-content-properties.js';
import { CardMediaPropertiesBase } from './card-base-media-properties.js';
import { CardTextLayoutPropertiesBase } from './card-base-text-layout-properties.js';
import { CardStatePropertiesBase } from './card-base-state-properties.js';
import { CardInteractionPropertiesBase } from './card-base-interaction-properties.js';
import { CardSurfacePropertiesBase } from './card-base-surface-properties.js';
import { CardInternalStateBase } from './card-base-internal-state.js';

/** Reactive property table of the card: the literal tables of the property base classes, in chain order. */
export const CARD_PROPERTIES = {
  ...CardContentPropertiesBase.properties,
  ...CardMediaPropertiesBase.properties,
  ...CardTextLayoutPropertiesBase.properties,
  ...CardStatePropertiesBase.properties,
  ...CardInteractionCorePropertiesBase.properties,
  ...CardInteractionPropertiesBase.properties,
  ...CardSurfacePropertiesBase.properties,
  ...CardInternalStateBase.properties,
};
