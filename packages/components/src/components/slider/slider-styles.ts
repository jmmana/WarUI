import { WarElement } from '../../base/war-element.js';
import { buildSliderThemeStyles } from './slider-theme.js';
import { sliderBaseStyles } from './slider-styles-base.js';
import { sliderTrackStyles } from './slider-styles-track.js';
import { sliderThumbStyles } from './slider-styles-thumb.js';
import { sliderAdornmentsStyles } from './slider-styles-adornments.js';
import { sliderGradientsStyles } from './slider-styles-gradients.js';
import { sliderVariantsStyles } from './slider-styles-variants.js';
import { sliderModesStyles } from './slider-styles-modes.js';
import { sliderFormsStyles } from './slider-styles-forms.js';
import { sliderPanelsStyles } from './slider-styles-panels.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';

/** Stylesheets applied to WarSlider, base styles first. */
export const sliderStyles = [
  WarElement.styles,
  buildSliderThemeStyles(),
  sliderBaseStyles,
  sliderTrackStyles,
  sliderThumbStyles,
  sliderAdornmentsStyles,
  sliderGradientsStyles,
  sliderVariantsStyles,
  sliderModesStyles,
  sliderFormsStyles,
  sliderPanelsStyles,
  requiredLabelStyles,
];
