/** The settings of war-form that say how messages are shown and read (FORM-A05). */
import type {
  WarFormAnnouncement,
  WarFormBlockedReason,
  WarFormHistoryEntry,
  WarFormSubmitResult,
  WarFormRetryPolicy,
  WarFormStaleResult,
} from './form-submit-types.js';
import type { WarFormValues } from './form-types.js';
import type { WarFormSubmitContext } from './form-submit-types.js';
import type {
  WarFormAnnouncementOptions,
  WarFormErrorContainer,
  WarFormErrorDisplayMode,
  WarFormErrorPlacement,
  WarFormMissingMessage,
  WarFormTitleOptions,
} from './form-display-types.js';
import type { Untyped } from './form-path-types.js';
import type { WarFormServerErrorMapper } from './form-server-paths.js';
import type { WarFormRevealSection } from './form-sections.js';
import type {
  WarFormErrorTemplate,
  WarFormSummaryContext,
} from './form-renderers.js';
import { WarFormApi } from './war-form-api.js';

export abstract class WarFormDisplayOptions<
  TValues = Untyped,
> extends WarFormApi<TValues> {
  /** When messages show; unset shows each as it is found. */
  declare errorDisplayMode?: WarFormErrorDisplayMode;
  /** What rechecks a field after a submit, with `errorDisplayMode`. */
  declare revalidateMode?: 'change' | 'blur';
  /** Where a message goes: `below` (default), `above` or `inline-end`. */
  declare errorPlacement?: WarFormErrorPlacement;
  /** An own element for the messages of a field. */
  declare errorContainer?: WarFormErrorContainer;
  /** Keeps the line of a message there, so nothing moves. */
  declare reserveErrorSpace?: boolean;
  /** True lists every failing rule of a field; false shows the first. */
  declare showAllErrors?: boolean;
  /** The most messages of a list; 0 or unset for all. */
  declare maxErrorsPerField?: number;
  /** Rule keys in the order their messages matter. */
  declare validatorPriority?: readonly string[];
  /** Asked for a text nobody has; its answer is shown. */
  declare onMissingMessage?: WarFormMissingMessage;
  /** How changes of the errors are read to a screen reader. */
  declare liveAnnouncements?: WarFormAnnouncementOptions;
  /** Where the messages of no field go; the summary or the banner. */
  declare formErrorPlacement?: 'banner' | 'summary-only' | 'both';
  /** Gives the banner a button that hides it; the errors stay. */
  declare formErrorDismissible?: boolean;
  /** What becomes of a server message for no field; `form-level` by default. */
  declare unmappedErrorPolicy?: 'form-level' | 'drop' | 'console';
  /** Server names of fields and the paths they mean. */
  declare fieldPathAliases?: Readonly<Record<string, string>>;
  /** Asked where each server message goes, after the aliases. */
  declare serverErrorMapper?: WarFormServerErrorMapper;
  /** Said beside a field while it is checked. */
  declare pendingMessage?: string;
  /** Puts the number of errors before the page title after a failed submit. */
  declare documentTitlePrefix?: WarFormTitleOptions;
  /** False writes typed values into messages without direction isolation. */
  declare bidiIsolateInterpolations?: boolean;
  /** How an invalid field moves; still for a reader who wants less motion. */
  declare errorAnimation?: 'none' | 'fade' | 'shake';
  /** Puts the number of errors on the header of each section. */
  declare sectionErrorBadges?: boolean;
  /** False leaves closed sections closed when the focus goes to a field. */
  declare revealOnFocus?: boolean;
  /** Opens a section of the page's own; the focus waits for it. */
  declare revealSection?: WarFormRevealSection;
  /** The look of the messages of a field; its output takes `context.id`. */
  declare fieldErrorTemplate?: WarFormErrorTemplate;
  /** The look of one item of the summary; a link is added when it has none. */
  declare summaryItemTemplate?: WarFormErrorTemplate;
  /** The look of the whole list of the summary. */
  declare summaryTemplate?: WarFormErrorTemplate<WarFormSummaryContext>;
  /** Room left above a field scrolled to, in pixels. */
  declare scrollOffset?: number;
  /** Reads a text of the page, in the same queue as the messages. */
  declare readonly announce: (
    message: string,
    politeness?: 'polite' | 'assertive',
  ) => Promise<void>;
  /** Puts a message of the page on a field; it stays as a server one does. */
  declare readonly setFieldError: (
    path: string,
    error: string | { message: string; key?: string; severity?: 'error' },
  ) => Promise<void>;
  /** Takes every message off a field. */
  declare readonly clearFieldError: (path: string) => Promise<void>;
  /** Whether there is a message, on a path or anywhere. */
  declare readonly hasErrors: (path?: string) => boolean;
  /** When the submit buttons are blocked; never when unset. */
  declare submitBlockedWhen?: readonly WarFormBlockedReason[];
  /** `aria` (default) keeps a blocked button focusable; `native` disables it. */
  declare disableMode?: 'aria' | 'native';
  /** Why submitting is blocked now. There once the form code is here. */
  declare readonly submitBlockedReason?: WarFormBlockedReason;
  /** The attributes of a submit button of your own, right now. */
  declare readonly getSubmitButtonProps?: () => Record<string, string>;
  /** Sends again by itself after a failure; never when unset. */
  declare retryPolicy?: WarFormRetryPolicy;
  /** False ends the retries; every thrown failure is retried when unset. */
  declare shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** The attempt that comes or runs. There once the form code is here. */
  declare readonly retryAttempt?: number;
  /** When the next attempt starts, in `Date.now()` time. */
  declare readonly nextRetryAt?: number;
  /** Ends the retries with `aborted`. There once the form code is here. */
  declare readonly cancelRetry?: () => boolean;
  /** `all` (default) reports every answer, `latestWins` only the newest. */
  declare resultPolicy?: 'latestWins' | 'all';
  /** Hears of an answer that `latestWins` dropped. */
  declare onStaleResult?: (
    stale: WarFormStaleResult,
    values: WarFormValues,
  ) => void;
  /** Puts the expected result on the page; answers how to take it back. */
  declare onOptimistic?: (
    values: WarFormValues,
    context: WarFormSubmitContext,
  ) => (() => void) | void;
  /** Hears that a guess was taken back. */
  declare onRollback?: (values: WarFormValues, error: unknown) => void;
  /** True while a guess is not confirmed. There once the form code is here. */
  declare readonly isOptimistic?: boolean;
  /** The values of that guess. */
  declare readonly optimisticValues?: WarFormValues;
  /** False keeps the sends quiet: on its way, saved, cancelled, retrying. */
  declare announceSubmit?: boolean;
  /**
   * Your own words for them; `{attempt}` and `{total}` in `retrying`. `failed`
   * is also the message the form shows.
   */
  declare announcementMessages?: Partial<Record<WarFormAnnouncement, string>>;
  /** True: the browser posts the form after the checks, handler or not. */
  declare nativeSubmit?: boolean;
  /** `bracket` posts `a.b[0]` as `a[b][0]`; names as written when unset. */
  declare nameSerialization?: 'dot' | 'bracket';
  /** False leaves the page's form to the browser: no checks, no handler. */
  declare enhance?: boolean;
  /** True once the form code runs it, unless `enhance` is false. */
  declare readonly isEnhanced?: boolean;
  /** `submit()` that answers how it ended; never rejects. */
  declare readonly submitForResult: (
    intent?: string,
  ) => Promise<WarFormSubmitResult>;
  /** Keys that send the form, like `mod+s`; none when unset. */
  declare submitShortcut?: string;
  /** `form` (default) hears them inside only, `global` on the whole page. */
  declare submitShortcutScope?: 'form' | 'global';
  /** 0 to 1 as the handler reports it, else null. */
  declare readonly submitProgress?: number | null;
  declare onSubmitProgress?: (progress: number) => void;
  /** Keeps the last sends, 20 unless `limit` says otherwise. */
  declare devtools?: boolean | { limit?: number };
  /** The recorded sends, oldest first. There once the form code is here. */
  declare readonly getSubmissionHistory?: () => WarFormHistoryEntry[];
  /** What Enter does in a field; `native` when unset. */
  declare enterKeySubmit?: 'native' | 'never' | 'lastField' | 'modifier';
  /** True moves to the next field with an Enter that does not send. */
  declare enterAdvancesFocus?: boolean;
  /** Your own words for how Enter sends; false shows no hint. */
  declare enterSubmitHint?: string | false;
  /** False leaves the fields untouched by a submit. */
  declare touchAllOnSubmit?: boolean;
  /** `first` field, or a selector, to focus after a success. */
  declare focusAfterSuccess?: string;
  /** True leaves Enter to a widget of your own. */
  declare isEnterSubmitExempt?: (field: HTMLElement) => boolean;
  /** The fields while a send runs; `none` when unset. */
  declare lockWhilePending?: 'readonly' | 'none' | 'trackChanges';
  /** With `trackChanges`, the paths edited since the send was made. */
  declare readonly changedSinceSubmit?: readonly string[];
}
