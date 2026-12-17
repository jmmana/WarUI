import { defineWarElement } from '../../base/registration.js';
import { WarTextBox } from '../text-box/war-text-box.js';
import { en as maskedInputEnglish } from '@warlockcode/warui-core/i18n/messages/masked-input';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarMaskedInputState, WarMaskedInputSubmit, WarMaskedInputCopyPolicy, WarMaskedInputValidator, WarMaskedInputDispatch, WarMaskedInputStorage, WarMaskedInputDetail, WarMaskedInputDefinition, WarMaskedInputSnapshot } from './masked-input-types.js';
import { getMaskedInputHost } from './masked-input-host.js';
import { MASKED_INPUT_LAYOUT_STYLES } from './masked-input-styles-layout.js';
import { MaskedInputBaseMaskProperties } from './masked-input-base-mask-properties.js';
import { MaskedInputBaseBehaviorProperties } from './masked-input-base-behavior-properties.js';

export type { WarMaskedInputState, WarMaskedInputSubmit, WarMaskedInputCopyPolicy, WarMaskedInputValidator, WarMaskedInputDispatch, WarMaskedInputStorage, WarMaskedInputDetail, WarMaskedInputDefinition, WarMaskedInputSnapshot } from './masked-input-types.js';

registerMessages('masked-input', 'en', maskedInputEnglish);

/**
 * A text field that formats and checks what is typed against a pattern or a
 * preset, keeping the masked text, the raw characters and a typed value.
 * @tag war-masked-input
 * @fires war-complete - The pattern was filled. Detail: `{ value, raw, typed }`.
 * @fires war-paste - Text was pasted. Detail: `{ pasted, kept }`.
 * @fires war-mode-change - Insert or overwrite editing changed. Detail: `{ mode }`.
 * @fires war-error - A host function threw. Detail: `{ message }`.
 * @csspart placeholder - Ghost text of the remaining pattern.
 * @csspart boxes - Box per character layout.
 * @csspart format-hint - Plain words explanation of the mask.
 * @csspart preview - Formatted preview.
 * @csspart suggestion - Suggested correction button.
 * @csspart lock - Locked notice.
 * @csspart debug - Diagnostics panel.
 */
export class WarMaskedInput extends MaskedInputBaseBehaviorProperties {
  static override properties = {
    ...MaskedInputBaseMaskProperties.properties,
    ...MaskedInputBaseBehaviorProperties.properties,
  };

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    ...WarTextBox.features,
    boxes: {
      props: { layout: '' },
      load: () => import('./features/boxes.js'),
    },
    remaining: {
      props: { remainingMessages: undefined },
      load: () => import('./features/remaining.js'),
    },
  });

  static override styles = [
    ...WarTextBox.styles,
    MASKED_INPUT_LAYOUT_STYLES,
  ];

  constructor() {
    super();
    this.addEventListener('focusin', () => {
      getMaskedInputHost(this).stats.focus++;
      getMaskedInputHost(this).committedText = this.value;
    });
    this.addEventListener('focusout', () => getMaskedInputHost(this).stats.blur++);
  }
}

defineWarElement('masked-input', WarMaskedInput);

declare global {
  interface HTMLElementTagNameMap {
    'war-masked-input': WarMaskedInput;
  }
}
