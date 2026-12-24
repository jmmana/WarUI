import { defineFeatures } from '../../base/features.js';

/** Lazy optional features of the slider, loaded when their trigger property is set. */
export const sliderFeatures = defineFeatures({
  speed: {
    props: { speed: false },
    load: () => import('./features/speed.js'),
  },
  rating: {
    props: { rating: false },
    load: () => import('./features/rating.js'),
  },
  zoom: {
    props: { zoom: false },
    load: () => import('./features/zoom.js'),
  },
  presets: {
    props: { presets: null },
    load: () => import('./features/presets.js'),
  },
  wheel: {
    props: { wheel: false },
    load: () => import('./features/wheel.js'),
  },
  buttons: {
    props: { buttons: false },
    load: () => import('./features/buttons.js'),
  },
  hold: {
    props: { holdToFill: false },
    load: () => import('./features/hold.js'),
  },
  floating: {
    props: { floating: false, popoverOpen: false },
    load: () => import('./features/floating.js'),
  },
  linkedElement: {
    props: { syncWith: null },
    load: () => import('./features/linked-element.js'),
  },
  feedbackTone: {
    props: { haptics: false, sound: false },
    load: () => import('./features/feedback-tone.js'),
  },
  linkGroup: {
    props: { link: '' },
    load: () => import('./features/link-group.js'),
  },
  media: {
    props: { media: null },
    load: () => import('./features/media.js'),
  },
  keyboardAlternatives: {
    props: { keyboardAlternatives: false, showKeymap: false },
    load: () => import('./features/keyboard-alternatives.js'),
  },
});
