import { sliderValueProperties } from './slider-properties-value.js';
import { sliderLocaleProperties } from './slider-properties-locale.js';
import { sliderInteractionProperties } from './slider-properties-interaction.js';
import { sliderDisplayProperties } from './slider-properties-display.js';
import { sliderDataProperties } from './slider-properties-data.js';
import { sliderStateProperties } from './slider-properties-state.js';

/** Reactive property declarations for WarSlider, grouped by purpose. */
export const sliderProperties = {
  ...sliderValueProperties,
  ...sliderLocaleProperties,
  ...sliderInteractionProperties,
  ...sliderDisplayProperties,
  ...sliderDataProperties,
  ...sliderStateProperties,
};
