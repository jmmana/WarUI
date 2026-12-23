import { TextBoxDisplayPropertiesBase } from './text-box-base-display-properties.js';
import { TextBoxValidationPropertiesBase } from './text-box-base-validation-properties.js';
import { TextBoxEditingPropertiesBase } from './text-box-base-editing-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { textBoxStyles } from './text-box-styles.js';
import { en as textBoxEnglish } from '@warlockcode/warui-core/i18n/messages/text-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarTextBoxProblem, WarTextBoxMessages } from './text-box-types.js';

export type { WarTextBoxValueDetail, WarTextBoxValidationDetail, WarTextBoxValidity, WarTextBoxProblem, WarTextBoxMessages } from './text-box-types.js';

registerMessages('text-box', 'en', textBoxEnglish);

export type WarTextBoxMessageFormatter = (
  problem: WarTextBoxProblem,
  values: { label: string; min: number; max: number; length: number },
) => string | undefined;
import { textBoxGlobals } from './text-box-shared-state.js';

/** Application wide validation messages, used when a field defines none. */
export const WarValidation = {
  setGlobalMessages(messages: WarTextBoxMessages): void {
    textBoxGlobals.messages = { ...messages };
  },
};

/**
 * A native text field, single or multiline, with label, helper text, validation and
 * native form participation. A `value` assigned before the first render makes
 * the field controlled; otherwise `defaultValue` seeds an uncontrolled field.
 * @tag war-text-box
 * @fires war-submit - Ctrl or Cmd plus Enter, or Enter when `enter-behavior` is `send`. Detail: `{ value }`.
 * @fires war-count-change - Detail: `{ count, max, mode }`; once per update, so a burst of edits reports once.
 * @fires war-line-count-change - Detail: `{ lines }`.
 * @fires war-height-change - Detail: `{ height }`.
 * @fires war-overflow-change - Detail: `{ overflowing }`.
 * @fires war-size-change - The user resized the field. Detail: `{ width, height }`.
 * @csspart resize-handle - Keyboard resize handle.
 * @fires war-debounced-value-change - After a typing pause of `debounce-ms`. Detail: `{ value }`.
 * @fires war-throttled-value-change - At most once per `throttle-ms`. Detail: `{ value }`.
 * @fires war-autofill - The browser autofilled the field. Detail: `{ value }`.
 * @slot prefix - Content before the input.
 * @slot suffix - Content after the input.
 * @slot before - A button attached before the field.
 * @slot after - A button attached after the field.
 * @fires war-action - A button of `actions` was used. Detail: `{ name, value }`.
 * @fires war-reject - Typed characters were refused. Detail: `{ rejected }`.
 * @fires war-length-change - Detail: `{ length, remaining, max }`.
 * @fires war-input - The user changed the text. Detail: `{ value }`.
 * @fires war-value-change - The proposed value; controlled hosts assign it back. Detail: `{ value }`.
 * @fires war-change - The edit was committed by Enter or blur. Detail: `{ value }`.
 * @fires war-validation-change - The visible invalid state changed. Detail: `{ invalid, message }`.
 * @csspart label - Native label.
 * @csspart field - Bordered container.
 * @csspart input - Native input.
 * @csspart helper - Helper text.
 * @csspart error - Error message.
 */
export class WarTextBox extends TextBoxEditingPropertiesBase {

  static readonly formAssociated = true;
  static override properties = {
    ...TextBoxDisplayPropertiesBase.properties,
    ...TextBoxValidationPropertiesBase.properties,
    ...TextBoxEditingPropertiesBase.properties,
  };

  static override styles = [WarElement.styles, textBoxStyles];

  /**
   * Loaded when one of their properties leaves the default listed here (the
   * constructor's value); `text-box/full` loads all.
   */
  static override features = defineFeatures({
    appearance: {
      props: { variant: 'outlined', size: 'md', density: 'standard', labelPlacement: 'top', theme: 'auto' },
      load: () => import('./features/appearance.js'),
    },
    mask: {
      props: {
        mask: '',
        unmask: false,
        maskType: '',
        maskTokens: undefined,
        masks: undefined,
        formatOnBlur: undefined,
        parseOnFocus: undefined,
      },
      load: () => import('./features/mask.js'),
    },
    paste: {
      props: {
        cleanPaste: false,
        pasteTransform: undefined,
        allowedChars: '',
        textCase: 'none',
        trim: 'none',
        unicodeForm: '',
        normalizeDigits: false,
      },
      load: () => import('./features/paste.js'),
    },
    counter: {
      props: {
        counter: '',
        countMode: 'character',
        maxWords: undefined,
        counterFormatter: undefined,
        counterThreshold: 0,
        localizedCounter: false,
        ignoreWhitespace: false,
      },
      load: () => import('./features/counter.js'),
    },
    multiline: {
      props: {
        multiline: false,
        rows: 3,
        autoGrow: false,
        noShrink: false,
        minRows: undefined,
        maxRows: undefined,
        resize: 'none',
        resizeStep: 16,
        wrap: 'soft',
        wrapColumn: 0,
        tabBehavior: 'focus',
        tabSize: 2,
        insertSpaces: true,
        enterBehavior: 'newline',
        sizeToPlaceholder: false,
        cols: undefined,
      },
      load: () => import('./features/multiline.js'),
    },
    actions: {
      props: {
        clearable: false,
        revealable: false,
        copyable: false,
        searchable: false,
        actions: undefined,
        escapeClears: false,
        statusIcons: false,
      },
      load: () => import('./features/actions.js'),
    },
    suggestions: {
      props: {
        suggestions: undefined,
        suggestionProvider: undefined,
        inlineHint: '',
      },
      load: () => import('./features/suggestions.js'),
    },
    validation: {
      props: {
        rules: undefined,
        dependsOn: '',
        asyncValidator: undefined,
        asyncDebounce: 300,
      },
      load: () => import('./features/validation.js'),
    },
    autofill: {
      props: { detectAutofill: false, announceAutofill: false },
      load: () => import('./features/autofill.js'),
    },
    timing: {
      props: {
        debounceMs: 0,
        throttleMs: 0,
        noThrottleTrailing: false,
        coalesce: false,
        perfMarks: false,
      },
      load: () => import('./features/timing.js'),
    },
    purpose: {
      props: { purpose: '', ariaDelegate: undefined },
      load: () => import('./features/purpose.js'),
    },
    testing: {
      props: { testMode: false, testId: '' },
      load: () => import('./features/testing.js'),
    },
  });
  constructor() {
    super();
    this.addEventListener('focusin', () => {
      this.focused = true;
    });
    this.addEventListener('focusout', () => {
      this.focused = false;
    });
    this.addEventListener('invalid', () => {
      this.showErrors = true;
    });
  }
}

defineWarElement('text-box', WarTextBox);

declare global {
  interface HTMLElementTagNameMap {
    'war-text-box': WarTextBox;
  }
}
