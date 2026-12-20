import { LocalizeController } from '../../controllers/localize-controller.js';
import { buttonGroupMessages } from './button-group-constants.js';
import type { Message } from '@warlockcode/warui-core';
import type { AppliedAttributes } from './group-layout.js';
import type { ButtonGroupA11ySnapshot } from './button-group-a11y.js';
import {
  ButtonGroupRingLog,
  type WarButtonGroupLogEntry,
  BUTTON_GROUP_EVENT_LOG_LIMIT,
} from './button-group-reliability.js';
import { ButtonGroupPerformancePropertiesBase } from './button-group-base-performance-properties.js';

/** Holds the private timers, observers, queues and bookkeeping state of the button group. */
export class ButtonGroupInternalStateBase extends ButtonGroupPerformancePropertiesBase {
  protected readonly localize = new LocalizeController(
    this,
    buttonGroupMessages,
  );

  protected catalog: Readonly<Record<string, Message>> = {};

  protected loadedFor: string | undefined;

  protected announcedLocale: string | undefined;

  protected readonly originalText = new WeakMap<HTMLElement, string>();

  protected readonly originalLabelAttr = new WeakMap<HTMLElement, string>();

  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected defaultsApplied = false;

  protected disabledByForm = false;

  protected stateHovered = false;

  protected stateFocused = false;

  protected themeApplied = false;

  protected regionThemeApplied = false;

  protected appliedHostVars = new Set<string>();

  protected paletteButtons = new Set<HTMLElement>();

  protected cspShadowDisposer: (() => void) | undefined;

  protected cspLightDisposer: (() => void) | undefined;

  protected indicatorVars: {
    x: string;
    y: string;
    w: string;
    h: string;
  } | null = null;

  protected feedbackTimer: unknown;

  protected readonly applied: AppliedAttributes = new WeakMap();

  protected known = new Set<HTMLElement>();

  protected initial: unknown[] = [];

  protected closeDisposer: (() => void) | undefined;

  protected focusOnOpen: 'first' | 'last' | false = false;

  protected tipTimer: unknown;

  protected tipButton: HTMLElement | undefined;

  protected readonly pending = new Map<
    HTMLElement,
    { controller: AbortController; timer: unknown }
  >();

  protected confirmed: HTMLElement | undefined;

  protected confirmDisposer: (() => void) | undefined;

  protected focusConfirm = false;

  protected undoTimer: unknown;

  protected repeating:
    | { button: HTMLElement; count: number; timer: unknown; stop: () => void }
    | undefined;

  protected ticking = false;

  protected suppress: HTMLElement | undefined;

  protected readonly warned = new WeakSet<HTMLElement>();

  protected observer: MutationObserver | undefined;

  protected readonly optionData = new WeakMap<HTMLElement, unknown>();

  protected mutatingOptions = false;

  protected modeExplicit = false;

  protected persistedLoaded = false;

  protected rovingIndex = 0;

  protected typeaheadQuery = '';

  protected typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  protected splitPrimaryOriginal: { value: unknown; label: string } | undefined;

  protected hostObserver: MutationObserver | undefined;

  protected announcementQueue: string[] = [];

  protected announcementTimer: ReturnType<typeof setTimeout> | undefined;

  protected baselineSnapshot: ButtonGroupA11ySnapshot | undefined;

  protected lastTrackedButtons: HTMLElement[] = [];

  protected lastFocusedButton: HTMLElement | undefined;

  protected renderStart = 0;

  protected renderCount = 0;

  protected lastRenderMs = 0;

  protected maxRenderMs = 0;

  protected totalRenderMs = 0;

  protected overBudgetCount = 0;

  protected layoutReadCount = 0;

  protected isPaused = false;

  protected pendingWhilePaused = false;

  protected readonly pausedKeys = new Set<PropertyKey>();

  protected lastObservedSize: { width: number; height: number } | undefined;

  protected resizeUnsub: (() => void) | undefined;

  protected visibilityUnsub: (() => void) | undefined;

  protected readonly eventsRing =
    new ButtonGroupRingLog<WarButtonGroupLogEntry>(
      BUTTON_GROUP_EVENT_LOG_LIMIT,
    );

  protected readonly warningsRing = new ButtonGroupRingLog<string>(
    BUTTON_GROUP_EVENT_LOG_LIMIT,
  );

  protected readonly lastGoodLabels = new WeakMap<HTMLElement, string>();
}
