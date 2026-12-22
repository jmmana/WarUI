import { RADIO_GROUP_STATIC_DEFAULTS } from './radio-group-constants.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { radioGroupOtherValue } from './logic.js';
import { radioGroupLayoutStyles } from './radio-group-styles-layout.js';
import { radioGroupVariantStyles } from './radio-group-styles-variants.js';
import type { WarRadioGroupCause, WarRadioGroupChangeDetail, WarRadioGroupOption, WarRadioGroupState, WarRadioGroupValidator } from './types.js';
import { defineFeatures } from '../../base/features.js';
import './radio-group-items.js';
import type { PropertyDeclarations } from 'lit';
import { RadioGroupBaseOptionsProperties } from './radio-group-base-options-properties.js';
import { RadioGroupBaseBehaviorProperties } from './radio-group-base-behavior-properties.js';

export type {
  WarRadioGroupCause,
  WarRadioGroupChangeDetail,
  WarRadioGroupOption,
  WarRadioGroupState,
  WarRadioGroupValidator,
};

/** Reserved value of the built-in "Other" option. */
export { radioGroupOtherValue };

/**
 * Single choice among options, as radios, buttons, cards, swatches or a scale.
 * @tag war-radio-group
 * @fires {CustomEvent<WarRadioGroupChangeDetail>} war-change - The value changed. In controlled mode apply `detail.value` yourself.
 * @fires {CustomEvent<WarRadioGroupChangeDetail>} war-before-change - Cancelable; fires before `war-change`.
 * @fires war-items-change - Options changed; `detail.removed` is a checked value that disappeared.
 * @fires war-interaction - Local usage signal (focus, select, search); nothing is sent anywhere.
 * @fires war-error - Loading, saving or a template failed.
 * @fires war-locale-change - The effective locale or direction changed.
 * @slot - `<option value data-description disabled>` or native radio labels, used when `options` is not set.
 * @slot hint - Rich group hint.
 * @slot empty - Content shown without options.
 * @slot footer - Content below the options.
 * @csspart group - The radio group container.
 * @csspart legend - The group label.
 * @csspart hint - The group hint.
 * @csspart option - One option label.
 * @csspart heading - One option group heading.
 * @csspart description - One option description.
 * @csspart tooltip - Option help bubble.
 * @csspart error - Validation message.
 * @csspart warning - Soft warning.
 * @csspart summary - Summary of the choice.
 * @csspart preview - Preview panel.
 */
export class WarRadioGroup extends RadioGroupBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    ...RadioGroupBaseOptionsProperties.properties,
    ...RadioGroupBaseBehaviorProperties.properties,
  };

  /** Loaded when one of their properties is set; `radio-group/full` loads all. */
  static override features = defineFeatures({
    appearance: {
      props: { variant: 'radio', palette: '', theme: '', writingMode: 'horizontal-tb' },
      load: () => import('./features/appearance.js'),
    },
    persistence: {
      props: { persistKey: '' },
      load: () => import('./features/persistence.js'),
    },
    other: {
      props: { allowOther: false },
      load: () => import('./features/other.js'),
    },
    preview: {
      props: {
        preview: false,
        previewTemplate: undefined,
        summary: false,
        summaryTemplate: undefined,
      },
      load: () => import('./features/preview.js'),
    },
    save: {
      props: { saveChoice: undefined, asyncValidator: undefined },
      load: () => import('./features/save.js'),
    },
    controls: {
      props: {
        searchable: false,
        presets: undefined,
        confirmChange: false,
        virtual: false,
        textAlternative: 'none',
        debug: false,
      },
      load: () => import('./features/controls.js'),
    },
    remote: {
      props: { loadItems: undefined, cacheKey: '' },
      load: () => import('./features/remote.js'),
    },
  });

  static override styles = [WarElement.styles, radioGroupLayoutStyles, radioGroupVariantStyles];

  /** @internal */
  formError = '';

  /** A form's message, shown instead of the group's own ones; '' removes it. */
  setFormError(message: string): void {
    this.formError = message;
    this.requestUpdate();
  }

  constructor() {
    super();
    Object.assign(this, RADIO_GROUP_STATIC_DEFAULTS, {
      clock: () => Date.now(),
      collapsed: new Set<string>(),
    });
  }
}

defineWarElement('radio-group', WarRadioGroup);

/** Registers the group under another tag, for isolated micro-frontends. */
export function registerRadioGroupAs(
  tag: string,
  registry: CustomElementRegistry = customElements,
): void {
  if (!registry.get(tag)) registry.define(tag, class extends WarRadioGroup {});
}
