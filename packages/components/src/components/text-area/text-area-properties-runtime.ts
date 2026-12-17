import { booleanDefaultTrue } from './text-area-converters.js';

/** Reactive properties of the text area: performance, lazy loading and test hooks. */
export const textAreaRuntimeProperties = {
  container: { attribute: 'container' },
  tagPrefix: { type: String, attribute: 'tag-prefix', reflect: true },
  renderBudget: { type: Number, attribute: 'render-budget' },
  maxPoints: { type: Number, attribute: 'max-points' },
  sampling: { type: String, reflect: true },
  windowing: { type: Boolean, reflect: true },
  animated: {
    attribute: 'animate',
    converter: booleanDefaultTrue,
    reflect: true,
  },
  paused: { type: Boolean, reflect: true },
  lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
  sharedObservers: {
    attribute: 'shared-observers',
    converter: booleanDefaultTrue,
    reflect: true,
  },
  lazy: { type: Boolean, reflect: true },
  emptyMessage: { type: String, attribute: 'empty-message' },
  loading: { type: Boolean, reflect: true },
  partial: { type: Boolean, reflect: true },
  partialMessage: { type: String, attribute: 'partial-message' },
  invalid: { type: Boolean, reflect: true },
  invalidMessage: { type: String, attribute: 'invalid-message' },
  resizeMode: { type: String, attribute: 'resize-mode', reflect: true },
  minSize: { type: String, attribute: 'min-size' },
  testHooks: {
    attribute: 'test-hooks',
    converter: booleanDefaultTrue,
  },
  clock: { attribute: false },
  fixedLocale: { type: String, attribute: 'fixed-locale', reflect: true },
  diagnosticsPanel: {
    type: Boolean,
    attribute: 'diagnostics-panel',
    reflect: true,
  },
  featureLoader: { attribute: false },
};
