/** The `validation` options of `createPropertyGridApi` (PROP-A12). */
import {
  type WarValidationAnswer,
  type WarValidationContext,
  type WarPropertyValidation,
  type WarValidationMessage,
  type WarValidationSeverity,
  type WarValidationTrigger,
} from './validation-rule-types.js';

export type WarMessagePlacement = 'below' | 'inline-right' | 'tooltip-only';

export interface WarCrossRule {
  readonly ruleId?: string;
  /** Paths; a change of any runs the rule. */
  readonly dependsOn: readonly string[];
  readonly validate: (
    object: never,
    context: WarValidationContext,
  ) => WarValidationAnswer;
  /** `all` unset; or the paths that show the message. */
  readonly targets?: 'first' | 'last' | 'all' | readonly string[];
  readonly severity?: WarValidationSeverity;
  /** Runs also with an empty value. */
  readonly runWithEmpty?: boolean;
}

export type WarObjectValidator = (
  object: never,
  context: WarValidationContext,
) => WarValidationAnswer;

export type WarAsyncObjectValidator = (
  object: never,
  context: WarValidationContext & { readonly signal: AbortSignal },
) => PromiseLike<WarValidationAnswer>;

export interface WarValidationSummaryOptions {
  readonly enabled?: boolean;
  readonly position?: 'top' | 'bottom' | 'side' | 'external';
  /** Host element of `position: 'external'`. */
  readonly container?: HTMLElement;
  readonly includeSeverities?: readonly WarValidationSeverity[];
  readonly groupBy?: 'none' | 'category' | 'severity';
  readonly showWhen?: 'always' | 'afterSubmit' | 'hasErrors';
  readonly focusOnSubmit?: boolean;
  readonly openEditorOnNavigate?: boolean;
  /** `false` keeps the search and says the field is hidden. */
  readonly clearFilterOnNavigate?: boolean;
  /** Items listed before `show all`; 100 unset. */
  readonly maxItems?: number;
}

export interface WarValidationOptions {
  readonly requiredIndicator?: 'asterisk' | 'text' | 'none';
  readonly messagePlacement?: WarMessagePlacement;
  readonly maxMessagesPerProperty?: number;
  readonly showErrorIcon?: boolean;
  /** Smaller messages. */
  readonly compact?: boolean;
  /** `['error']` unset. */
  readonly blockingSeverities?: readonly WarValidationSeverity[];
  readonly severityIcons?: Partial<Record<WarValidationSeverity, string>>;
  readonly showInfo?: boolean;
  /** `commit` unset. */
  readonly validationTrigger?: WarValidationTrigger;
  /** Of a property that already showed an error; the same trigger unset. */
  readonly revalidateTrigger?: WarValidationTrigger;
  /** Values the app writes are checked; true unset. */
  readonly validateProgrammatic?: boolean;
  /** A blur because the window lost the focus counts. */
  readonly validateOnWindowBlur?: boolean;
  /** `always` unset. */
  readonly showErrorsWhen?: 'always' | 'touched' | 'dirty' | 'submitted';
  /** `keep-editing` unset. */
  readonly invalidCommitBehavior?: 'keep-editing' | 'revert' | 'keep-draft';
  /** `false` leaves `Escape` alone while the draft is valid. */
  readonly escapeCancels?: boolean;
  readonly ariaErrorStrategy?: 'describedby' | 'errormessage' | 'both';
  readonly announceErrors?: 'polite' | 'assertive' | 'off';
  /** 500 unset. */
  readonly announcementDebounceMs?: number;
  /** A field that turns required is announced. */
  readonly announceRequired?: boolean;
  readonly locale?: string;
  /** By rule id. */
  readonly validationMessages?: Readonly<Record<string, WarValidationMessage>>;
  readonly crossPropertyRules?: readonly WarCrossRule[];
  /** Outlines the fields that depend on the hovered one. */
  readonly highlightDependencies?: boolean;
  readonly objectValidators?: readonly WarObjectValidator[];
  readonly objectMessagePlacement?: 'top' | 'bottom' | 'summary-only';
  /** Object rules run also while property rules fail. */
  readonly objectRulesAlways?: boolean;
  readonly highlightRelated?: boolean;
  readonly summary?: WarValidationSummaryOptions;
  /** `Alt+Shift+N` unset; `''` turns it off. */
  readonly nextErrorShortcut?: string;
  /** `Alt+Shift+P` unset. */
  readonly previousErrorShortcut?: string;
  readonly validatorExceptionMessage?: string;
  /** True unset. */
  readonly asyncRunsAfterSync?: boolean;
  /** `wait` unset. */
  readonly pendingCommitPolicy?: 'wait' | 'block' | 'allow';
  readonly asyncObjectValidators?: readonly WarAsyncObjectValidator[];
  /** 10000 unset. */
  readonly asyncTimeoutMs?: number;
  readonly timeoutSeverity?: WarValidationSeverity;
  /** Times a failed object check is tried again. */
  readonly asyncRetry?: number;
  /** First wait between tries, doubled each time; 200 unset. */
  readonly asyncRetryDelayMs?: number;
  readonly asyncFailure?: {
    readonly message?: string;
    readonly severity?: WarValidationSeverity;
  };
  /** Hidden properties are checked. */
  readonly validateHidden?: boolean;
  /** `badge` unset. */
  readonly errorBubbling?: 'badge' | 'icon' | 'none';
}

/** What a descriptor says about the rules of its property. */
export interface WarPropertyRuleFields {
  /** The rules of `createPropertyGridApi`. */
  readonly validation?: WarPropertyValidation;
  /** The rules of each item of a collection. */
  readonly itemValidation?: WarPropertyValidation;
  readonly showLengthCounter?: boolean;
  readonly messagePlacement?: WarMessagePlacement;
  readonly validationTrigger?: WarValidationTrigger;
}
