/**
 * WarSlider with every feature loaded synchronously: for server rendering,
 * preloading, and tests that want no asynchronous step.
 */
import { provideFeatures } from '../../base/features.js';
import { WarSlider } from './war-slider.js';
import { catalog } from './slider-constants.js';
import { BUILTIN_AR } from './slider-locale-ar.js';
import { BUILTIN_DE } from './slider-locale-de.js';
import { BUILTIN_FR } from './slider-locale-fr.js';
import { BUILTIN_JA } from './slider-locale-ja.js';
import { BUILTIN_PL } from './slider-locale-pl.js';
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

// A server render cannot wait for a download: every built-in language is here.
catalog.register('ar', BUILTIN_AR);
catalog.register('de', BUILTIN_DE);
catalog.register('fr', BUILTIN_FR);
catalog.register('ja', BUILTIN_JA);
catalog.register('pl', BUILTIN_PL);

export * from './war-slider.js';
