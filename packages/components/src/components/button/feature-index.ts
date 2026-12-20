import { defineFeatures, type WarFeatures } from '../../base/features.js';
import { appearanceFeatures } from './button-features-appearance.js';
import { layoutFeatures } from './button-features-layout.js';
import { interactionFeatures } from './button-features-interaction.js';
import { contentFeatures } from './button-features-content.js';

/**
 * Every lazily loaded function of the button, with the properties, events and
 * context that load it. It is its own chunk: the button core downloads it the
 * first time a trigger fires, so the first load carries none of these loaders.
 */
export const features: WarFeatures = defineFeatures({
  ...appearanceFeatures,
  ...layoutFeatures,
  ...interactionFeatures,
  ...contentFeatures,
});
