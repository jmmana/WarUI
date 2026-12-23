/**
 * WarSlider with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSlider } from './war-slider.js';
import * as wheel from './features/wheel.js';
import * as buttons from './features/buttons.js';
import * as hold from './features/hold.js';
import * as floating from './features/floating.js';
import * as linkedElement from './features/linked-element.js';
import * as feedbackTone from './features/feedback-tone.js';
import * as linkGroup from './features/link-group.js';
import * as media from './features/media.js';
import * as keyboardAlternatives from './features/keyboard-alternatives.js';
import * as presets from './features/presets.js';
import * as rating from './features/rating.js';
import * as speed from './features/speed.js';
import * as zoom from './features/zoom.js';

provideFeatures(WarSlider, {
  wheel,
  buttons,
  hold,
  floating,
  linkedElement,
  feedbackTone,
  linkGroup,
  media,
  keyboardAlternatives,
  presets,
  rating,
  speed,
  zoom,
});

export * from './war-slider.js';
