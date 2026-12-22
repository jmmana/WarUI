import { capturePreUpgradeProperties } from './text-area-pre-upgrade.js';
import { WarElement } from '../../base/war-element.js';
import { getNextInstanceId } from './text-area-ids.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarTextAreaHistoryEntry, ActiveMentionMatch, WarTextAreaMentionItem, WarTextAreaMentionToken, WarTextAreaSnippetPlaceholder, WarTextAreaFindMatch, TypographyReplacement } from './text-area-editing-helpers.js';
import { type WarTextAreaHighlightInput, collectSyntaxHighlightSpans } from './text-area-presentation-helpers.js';

/** Private identifiers, timers and caches shared by every part of the text area. */
export abstract class TextAreaBaseState extends WarElement {
  private readonly textareaId = `war-text-area-${getNextInstanceId()}`;

  private readonly reasonId = `${this.textareaId}-reason`;

  private readonly errorId = `${this.textareaId}-error`;

  private readonly warningId = `${this.textareaId}-warning`;

  private readonly successId = `${this.textareaId}-success`;

  private readonly hintId = `${this.textareaId}-hint`;

  private readonly tabHintId = `${this.textareaId}-tab-hint`;

  private readonly busyId = `${this.textareaId}-busy`;

  private readonly counterId = `${this.textareaId}-counter`;

  private readonly a11ySummaryId = `${this.textareaId}-a11y-summary`;

  private readonly externalLabelId = `${this.textareaId}-ext-label`;

  private readonly externalDescId = `${this.textareaId}-ext-desc`;

  private readonly textAlternativeId = `${this.textareaId}-text-alt`;

  private readonly tooltipId = `${this.textareaId}-tooltip`;

  private readonly mentionListId = `${this.textareaId}-mentions`;

  private readonly chatHintId = `${this.textareaId}-chat-hint`;

  private readonly promptsId = `${this.textareaId}-prompts`;

  private readonly smsStatusId = `${this.textareaId}-sms`;

  private readonly reviewHintId = `${this.textareaId}-review-hint`;

  private readonly notePreviewId = `${this.textareaId}-note`;

  private readonly bioPreviewId = `${this.textareaId}-bio`;

  private readonly commentPreviewId = `${this.textareaId}-comment-preview`;

  private readonly commentWriteTabId = `${this.textareaId}-tab-write`;

  private readonly commentPreviewTabId = `${this.textareaId}-tab-preview`;

  private readonly internals: ElementInternals | undefined;

  private readonly live: LiveRegionController;

  private committedValue = '';

  private lastWarChangeValue: string | undefined;

  private pendingExternalValue: string | undefined;

  private portalHost: HTMLElement | null = null;

  private portalShadow: ShadowRoot | null = null;

  private readonly portalInstanceId = getNextInstanceId();

  private isInitializedDefault = false;

  private isComposing = false;

  private pendingInternalValue: string | undefined;

  private isSpellcheckSet = false;

  private isAutocorrectSet = false;

  private isAutocapitalizeSet = false;

  private isAutocompleteSet = false;

  private historyEntries: WarTextAreaHistoryEntry[] = [
    {
      value: '',
      selectionStart: 0,
      selectionEnd: 0,
      timestamp: 0,
      groupKind: 'discrete',
    },
  ];

  private historyIndex = 0;

  private activeMention: ActiveMentionMatch | undefined;

  private mentionResults: WarTextAreaMentionItem[] = [];

  private mentionTokens: WarTextAreaMentionToken[] = [];

  private lastMentionQueryKey = '';

  private activePlaceholders: WarTextAreaSnippetPlaceholder[] = [];

  private findMatches: WarTextAreaFindMatch[] = [];

  private isFindRegex = false;

  private pendingTypographyRevert: TypographyReplacement | undefined;

  private activeRecognition: { stop?: () => void; abort?: () => void } | undefined;

  private pendingFocus: FocusOptions | undefined;

  private savedSelection: { start: number; end: number } | undefined;

  private lastReportedSelection: { start: number; end: number } | undefined;

  private resizeObserver: ResizeObserver | undefined;

  private asyncTimer: ReturnType<typeof setTimeout> | undefined;

  private asyncController: AbortController | undefined;

  private asyncRequestId = 0;

  private copyResetTimer: ReturnType<typeof setTimeout> | undefined;

  private fullscreenReturnTarget: 'button' | 'textarea' | null = null;

  private isRowsExplicitlySet = false;

  private isAutoGrowExplicitlySet = false;

  private isMaxRowsExplicitlySet = false;

  private isWrapExplicitlySet = false;

  private isReflectingDefaults = false;

  private isLineNumbersExplicitlySet = false;

  private isCopyButtonExplicitlySet = false;

  private isTabBehaviorExplicitlySet = false;

  private isShowCountExplicitlySet = false;

  private isAttachableExplicitlySet = false;

  private isFontFamilyExplicitlySet = false;

  private isMaxLengthExplicitlySet = false;

  private lastSmsKey = '';

  private lastNoteKey = '';

  private lastReviewKey = '';

  private lastPreviewRenderKey = '';

  private internalTranslations: Record<string, string> = {};

  private inlineOriginalValue = '';

  private isInlinePendingFocusTextarea = false;

  private boundExternalForm: HTMLFormElement | null = null;

  private syntaxCache:
    | {
        text: string;
        highlight: WarTextAreaHighlightInput;
        active: boolean;
        spans: ReturnType<typeof collectSyntaxHighlightSpans>['spans'];
      }
    | undefined;

  private gutterMirror: HTMLElement | undefined;

  private lastLimitState: 'ok' | 'near' | 'at' | 'over' = 'ok';

  private lastAnnouncedError = '';

  private lastAnnouncedWarning = '';
  /** Keeps properties set before upgrade and creates internals and controllers. */
  constructor() {
    super();
    capturePreUpgradeProperties(this);
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
    this.live = new LiveRegionController(this, { debounce: 0 });
  }

}
