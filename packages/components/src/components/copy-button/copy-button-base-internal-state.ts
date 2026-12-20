import { LocalizeController } from '../../controllers/localize-controller.js';
import { copyButtonMessages } from './copy-button-constants.js';
import {
  CopyPerfTracker,
  CopyResourceRegistry,
  CopyLazyFeatureManager,
  CopyEventLog,
  type WarCopyErrorBoundaryState,
  createInitialErrorBoundaryState,
  type WarCopyDataSummary,
  type WarCopyUpdatePatch,
} from './copy-reliability.js';
import type { WarCopyResult } from './copy-button-types.js';
import type {
  ParsedShortcut,
  WarCopyPermissionState,
} from './copy-security.js';
import { resolve } from './copy-read-source.js';
import type { WarCopyA11ySnapshot } from './copy-a11y.js';
import { CopyHookPropertiesBase } from './copy-button-base-hook-properties.js';

/** Holds the private timers, observers, queues and bookkeeping state of the copy button. */
export class CopyInternalStateBase extends CopyHookPropertiesBase {
  protected readonly i18n = new LocalizeController(this, copyButtonMessages);

  protected readonly perfTracker = new CopyPerfTracker();

  protected readonly resources = new CopyResourceRegistry();

  protected readonly lazyManager = new CopyLazyFeatureManager();

  protected readonly eventHistory = new CopyEventLog();

  protected pending: Promise<WarCopyResult> | undefined;

  protected controller: AbortController | undefined;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected feedbackTimer: ReturnType<typeof setTimeout> | undefined;

  protected clearTimer: ReturnType<typeof setTimeout> | undefined;

  protected clearIntervalTimer: ReturnType<typeof setInterval> | undefined;

  protected clearDeadline = 0;

  protected lastCopiedSecret = '';

  protected clearDeferredOnVisible = false;

  protected stopVisibilityWatch: (() => void) | undefined;

  protected stopShortcutWatch: (() => void) | undefined;

  protected stopOutsideConfirm: (() => void) | undefined;

  protected parsedShortcut: ParsedShortcut | null = null;

  protected permissionState: WarCopyPermissionState = 'unknown';

  protected permissionStatus: PermissionStatus | undefined;

  protected confirmResolver: ((accepted: boolean) => void) | undefined;

  protected confirmExecution:
    | {
        resolve: (result: WarCopyResult) => void;
        runNow: () => Promise<WarCopyResult>;
      }
    | undefined;

  protected pendingFocus: FocusOptions | undefined;

  protected disconnectedDuringWork = false;

  protected persistedHydrated = false;

  protected hydratingPersist = false;

  protected interactionSeq = 0;

  protected nextTrigger: 'click' | 'shortcut' | 'api' = 'api';

  protected readonly itemTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();

  protected flip = false;

  protected lastEmpty = false;

  protected removeToast: (() => void) | undefined;

  protected burstTimer: ReturnType<typeof setTimeout> | undefined;

  protected pendingAnnouncements = new Map<string, string>();

  protected a11yBaseline: WarCopyA11ySnapshot | undefined;

  protected lastChangeSummary = '';

  protected warnedMissingLabel = false;

  protected tipHovered = false;

  protected tipPopHovered = false;

  protected tipFocused = false;

  protected hadManualFocus = false;

  protected attrObserver: MutationObserver | undefined;

  protected loadedForLocale: string | undefined;

  protected lastLocaleKey: string | undefined;

  protected boundaryError: WarCopyErrorBoundaryState =
    createInitialErrorBoundaryState();

  protected lastDataSummary: WarCopyDataSummary | undefined;

  protected queuedPatch: WarCopyUpdatePatch | undefined;

  protected lastObservedSize = { width: -1, height: -1 };

  protected stopResizeWatch: (() => void) | undefined;

  protected stopIntersectionWatch: (() => void) | undefined;

  protected previousFocus: HTMLElement | undefined;

  protected lastSeed = 0;
}
