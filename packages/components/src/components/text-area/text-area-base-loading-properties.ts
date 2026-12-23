import { booleanDefaultTrue } from './text-area-converters.js';
import { DEFAULT_RENDER_BUDGET_MS } from './text-area-reliability-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseRuntimeProperties } from './text-area-base-runtime-properties.js';

/** Rendering budget, lazy loading and state message properties of the text area.
 *
 * @attr {boolean} defer-external-updates - Defers outside `value` changes while the textarea is focused/composing.
 * @attr {string} container - CSS selector or `HTMLElement` container where popups portal.
 * @attr {string} tag-prefix - Tag prefix for micro-frontend scoped registration.
 * @attr {number} render-budget - Target frame budget in milliseconds (default `16`).
 * @attr {number} max-points - Maximum characters/lines rendered in auxiliary layers before sampling or windowing.
 * @attr {'none' | 'head-tail' | 'stride' | 'summary'} sampling - Large-data sampling strategy (`none`, `head-tail`, `stride`, or `summary`).
 * @attr {boolean} windowing - Windows auxiliary layers around the active caret/viewport for large inputs.
 * @attr {boolean} animate - Enables subtle animations on incremental updates unless reduced motion is active.
 * @attr {boolean} paused - Pauses incremental update processing and animations.
 * @attr {boolean} lazy-parts - Defers heavy auxiliary parts until the host is visible or interacted with.
 * @attr {boolean} shared-observers - Shares `ResizeObserver` and `IntersectionObserver` across instances (default `true`).
 * @attr {boolean} lazy - Loads rarely used feature modules on demand via dynamic `import()`.
 * @attr {string} empty-message - Designed empty-state guidance message shown when empty.
 * @attr {boolean} loading - Displays an accessible loading state and announces status.
 * @attr {boolean} partial - Displays an accessible partial-data notice while more content loads.
 * @attr {string} partial-message - Custom message shown in `partial` state.
 * @attr {boolean} invalid - Marks data as invalid and displays recovery guidance.
 * @attr {string} invalid-message - Custom guidance shown when `invalid` is active or bad input is detected.
 * @attr {'auto' | 'observer' | 'compact' | 'none'} resize-mode - Container responsiveness mode.
 * @attr {string} min-size - Minimum container dimensions (e.g. `'280px'` or `'280px 120px'`) before compact layout engages.
 */
export abstract class TextAreaBaseLoadingProperties extends TextAreaBaseRuntimeProperties {
  static override properties: PropertyDeclarations = {
    deferExternalUpdates: {
      type: Boolean,
      attribute: 'defer-external-updates',
      reflect: true,
    },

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
  };

  declare deferExternalUpdates: boolean;

  declare container: string | HTMLElement | undefined;

  declare tagPrefix: string;

  declare renderBudget: number;

  declare maxPoints: number | undefined;

  declare sampling: 'none' | 'head-tail' | 'stride' | 'summary';

  declare windowing: boolean;

  declare animated: boolean;

  declare paused: boolean;

  declare lazyParts: boolean;

  declare sharedObservers: boolean;

  declare lazy: boolean;

  declare emptyMessage: string;

  declare loading: boolean;

  declare partial: boolean;

  declare partialMessage: string;

  declare invalid: boolean;

  declare invalidMessage: string;

  declare resizeMode: 'auto' | 'observer' | 'compact' | 'none';

  declare minSize: string;

  constructor() {
    super();
    this.deferExternalUpdates = false;
    this.container = undefined;
    this.tagPrefix = '';
    this.renderBudget = DEFAULT_RENDER_BUDGET_MS;
    this.maxPoints = undefined;
    this.sampling = 'none';
    this.windowing = false;
    this.animated = true;
    this.paused = false;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = false;
    this.emptyMessage = '';
    this.loading = false;
    this.partial = false;
    this.partialMessage = '';
    this.invalid = false;
    this.invalidMessage = '';
    this.resizeMode = 'auto';
    this.minSize = '';
  }

}
