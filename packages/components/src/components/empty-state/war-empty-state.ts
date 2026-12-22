import { EmptyStateContentProperties } from './empty-state-content-properties.js';
import { EmptyStateBehaviorProperties } from './empty-state-behavior-properties.js';
import { EmptyStateLocaleProperties } from './empty-state-locale-properties.js';
import { EmptyStateStateProperties } from './empty-state-state-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { toneStyles } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { defineFeatures } from '../../base/features.js';
import type { WarEmptyStateActionDetail, WarEmptyStateVisibilityDetail, WarEmptyStateInteractionDetail } from './empty-state-types.js';
import { EMPTY_STATE_LAYOUT_STYLES } from './empty-state-styles-layout.js';
import { EMPTY_STATE_STATES_STYLES } from './empty-state-styles-states.js';

export type { WarEmptyStateType, WarEmptyStatePreset, WarEmptyStateDataState, WarEmptyStateBinding, WarEmptyStateLink, WarEmptyStateStep, WarEmptyStateActionDetail, WarEmptyStateVisibilityDetail, WarEmptyStateInteractionDetail, WarEmptyStateEventMap } from './empty-state-types.js';
export { warEmptyStateTokens, warEmptyStateReferenceStates } from './empty-state-constants.js';

export type {
  WarEmptyStateClock,
  WarEmptyStateContent,
  WarEmptyStateDataMessage,
  WarEmptyStateEventName,
  WarEmptyStatePerf,
  WarEmptyStateProducer,
  WarEmptyStateSampling,
} from './reliability.js';

/**
 * A message and optional actions for an empty or unavailable view.
 * @tag war-empty-state
 * @slot - Content to show when filled.
 * @slot image - Illustration. Use empty alt text for decorative images.
 * @slot empty - Alternate supporting content, with the body slot as a fallback.
 * @slot tooltip - Supplementary tooltip content supplied by the host.
 * @slot title - Alternate heading.
 * @slot body - Alternate supporting content.
 * @slot actions - Buttons or links that override the preset action.
 * @fires {WarEmptyStateEventMap['war-announce']} war-announce - A coalesced message committed to the polite live region.
 * @attribute aria-label - Overrides the accessible name fallback.
 * @attribute aria-labelledby - IDs of elements in the same tree that name the region.
 * @attribute aria-describedby - IDs of additional descriptions in the same tree.
 * @fires {WarEmptyStateEventMap['war-localechange']} war-localechange - The locale and direction changed after rendering.
 * @fires {CustomEvent<WarEmptyStateActionDetail>} war-action - A preset or slotted action, or one retry when the connection returns.
 * @fires {CustomEvent<WarEmptyStateVisibilityDetail>} war-show - The empty view became visible.
 * @fires {CustomEvent<WarEmptyStateVisibilityDetail>} war-hide - The empty view was hidden.
 * @fires {CustomEvent<WarEmptyStateInteractionDetail>} war-interaction - Action name and source, with no context or files.
 * @csspart title - Default heading.
 * @csspart description - Default description.
 * @fires {WarEmptyStateEventMap['war-error']} war-error - An optional content producer failed and can be retried.
 * @csspart base - Message container.
 * @csspart illustration - Illustration container.
 * @csspart action - Action container.
 * @csspart image - Illustration container.
 * @csspart actions - Action container.
 */
export class WarEmptyState extends EmptyStateStateProperties {

  /** Loaded when one of their properties is set; `empty-state/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: '' },
      load: () => import('./features/persist.js'),
    },
    timers: {
      props: { retryIn: 0, undo: 0 },
      load: () => import('./features/timers.js'),
    },
    binding: {
      props: { for: undefined },
      load: () => import('./features/binding.js'),
    },
    animation: {
      props: { animateContent: false },
      load: () => import('./features/animation.js'),
    },
    resize: {
      props: { resizeMode: undefined },
      load: () => import('./features/resize.js'),
    },
    guidance: {
      props: {
        suggestions: undefined, steps: undefined, helpLinks: undefined, media: undefined, support: '',
        importEnabled: false, dismissible: false, undoActive: false, remaining: 0,
      },
      load: () => import('./features/guidance.js'),
    },
  });
  static override properties = {
    ...EmptyStateContentProperties.properties,
    ...EmptyStateBehaviorProperties.properties,
    ...EmptyStateLocaleProperties.properties,
    ...EmptyStateStateProperties.properties,
  };

  static override styles = [
    WarElement.styles,
    toneStyles('empty-state'),
    EMPTY_STATE_LAYOUT_STYLES,
    EMPTY_STATE_STATES_STYLES,
  ];
}

// The first module to load owns the default tag. Other versions can opt into a prefix.
if (!globalThis.customElements?.get('war-empty-state'))
  defineWarElement('empty-state', WarEmptyState);

declare global {
  interface HTMLElementTagNameMap {
    'war-empty-state': WarEmptyState;
  }
  interface HTMLElementEventMap {
    'war-error': CustomEvent<{ error: unknown }>;
    'war-action': CustomEvent<WarEmptyStateActionDetail>;
    'war-announce': CustomEvent<{ message: string }>;
    'war-localechange': CustomEvent<{
      locale: string;
      direction: 'ltr' | 'rtl';
    }>;
    'war-show': CustomEvent<WarEmptyStateVisibilityDetail>;
    'war-hide': CustomEvent<WarEmptyStateVisibilityDetail>;
    'war-interaction': CustomEvent<WarEmptyStateInteractionDetail>;
  }
}
