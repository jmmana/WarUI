import { bufferedConverter, compareImagesConverter, confirmConverter, defaultTrueConverter, ratingConverter, speedConverter, zoomConverter } from './slider-model.js';
import type { WarSliderColorPalette } from './slider-theme.js';

/** Validation, linking, persistence, media, schedule and theme properties. */
export const sliderDataProperties = {
  busy: { type: Boolean, reflect: true },
  onSubmit: { attribute: false },
  persistKey: { attribute: 'persist-key', reflect: true },
  persistStorage: { attribute: 'persist-storage', reflect: true },
  persistTtl: { type: Number, attribute: 'persist-ttl' },
  persistVersion: { type: Number, attribute: 'persist-version' },
  media: { attribute: 'media' },
  volumeCurve: { attribute: 'volume-curve', reflect: true },
  muted: { type: Boolean, reflect: true },
  muteButton: { type: Boolean, attribute: 'mute-button', reflect: true },
  seek: { type: Boolean, reflect: true },
  buffered: { converter: bufferedConverter },
  chapters: { attribute: false },
  liveStream: { type: Boolean, attribute: 'live-stream', reflect: true },
  resetButton: { type: Boolean, attribute: 'reset-button', reflect: true },
  zoom: { converter: zoomConverter },
  throttle: { type: Number, reflect: true },
  lockWhileDragging: {
    attribute: 'lock-while-dragging',
    converter: defaultTrueConverter,
    reflect: true,
  },
  pending: { type: Boolean, reflect: true },
  confirm: { converter: confirmConverter },
  schedule: { attribute: false },
  compareImages: {
    attribute: 'compare-images',
    converter: compareImagesConverter,
  },
  rating: { converter: ratingConverter },
  neutralStart: { type: Boolean, attribute: 'neutral-start', reflect: true },
  speed: { converter: speedConverter },
  ssr: { type: Boolean, reflect: true },
  debug: { type: Boolean, reflect: true },
  theme: { reflect: true },
  selected: { type: Boolean, reflect: true },
  tokens: { attribute: false },
  brand: { attribute: false },
  palette: {
    converter: {
      fromAttribute: (raw: string | null) => {
        if (raw === null) return null;
        const trimmed = raw.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('{')) {
          try {
            return JSON.parse(trimmed) as WarSliderColorPalette;
          } catch {
            return trimmed;
          }
        }
        return trimmed;
      },
      toAttribute: (val: unknown) =>
        typeof val === 'string' ? val : null,
    },
  },
  fontScale: { type: Number, attribute: 'font-scale' },
  emptyText: { attribute: 'empty-text' },
  emptyMessage: { attribute: 'empty-message' },
  nonce: { reflect: true },
  adapter: { attribute: false },
  model: { attribute: false },
  container: { attribute: false },
  tagPrefix: { attribute: 'tag-prefix' },
  perf: { type: Boolean, reflect: true },
  renderBudget: { type: Number, attribute: 'render-budget' },
  maxPoints: { type: Number, attribute: 'max-points' },
  sampling: { reflect: true },
  windowing: { type: Boolean, reflect: true },
  animateChanges: {
    attribute: 'animate',
    converter: defaultTrueConverter,
    reflect: true,
  },
  paused: { type: Boolean, reflect: true },
  lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
  sharedObservers: {
    attribute: 'shared-observers',
    converter: defaultTrueConverter,
    reflect: true,
  },
  lazy: { type: Boolean, reflect: true },
  lazyLoader: { attribute: false },
  errorState: { type: Boolean, attribute: 'error-state', reflect: true },
  resizeMode: { attribute: 'resize-mode', reflect: true },
  minSize: { type: Number, attribute: 'min-size' },
  testHooks: {
    attribute: 'test-hooks',
    converter: defaultTrueConverter,
    reflect: true,
  },
  clock: { attribute: false },
  fixedLocale: { attribute: 'fixed-locale', reflect: true },
  referenceStates: { attribute: false },
  diagnosticsPanel: {
    type: Boolean,
    attribute: 'diagnostics-panel',
    reflect: true,
  },
};
