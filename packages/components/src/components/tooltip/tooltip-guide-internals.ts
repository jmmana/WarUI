import { LocalizeController } from '../../controllers/localize-controller.js';
import { joinHelp } from './tooltip-guide-state.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarTooltipGuide } from './war-tooltip-guide.js';
import { handleConditionSchedule } from './tooltip-guide-conditions.js';
import { handleInput, handleKey } from './tooltip-guide-steps.js';
import { syncTargetTracking } from './tooltip-guide-target.js';


/** Why a guide opens or closes. */
export type Cause =
  | 'api'
  | 'beacon'
  | 'condition'
  | 'help'
  | 'target'
  | 'escape'
  | 'dismiss'
  | 'skip'
  | 'finish'
  | 'nudge';

/** The protected members that moved functions need from the element. */
export interface TooltipGuideProtected {
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
}

/** The element as moved functions see it: public members plus the protected ones they need. */
export type TooltipGuideHost = Pick<WarTooltipGuide, keyof WarTooltipGuide> & TooltipGuideProtected;

/** Holds the private state of one TooltipGuideHost instance. */
export class TooltipGuideInternals {
  localize!: LocalizeController;
  visible = false;
  pending = false;
  fading = false;
  resume = false;
  seen = false;
  beaconDismissed = false;
  response = false;
  cause: Cause = 'api';
  waitingCause?: Cause;
  announce = '';
  target?: HTMLElement;
  reconcileObserver?: MutationObserver;
  anchorListening?: AbortController;
  conditions?: AbortController;
  documentListening?: AbortController;
  untrack?: () => void;
  positionReference?: HTMLElement;
  positionLayer?: HTMLElement;
  positionEpoch = 0;
  configuration = 0;
  idleTimer?: ReturnType<typeof setTimeout>;
  fadeTimer?: ReturnType<typeof setTimeout>;
  conditionCount = 0;
  conditionShows = 0;
  conditionLast = -Infinity;
  nudgeShows = 0;
  help?: ReturnType<typeof joinHelp>;
  helpOwner = false;
  joinedGroup: string | undefined;
  helpPinned = false;
  focusOrigin?: HTMLElement;
  readonly handleConditionSchedule: () => void;
  readonly onKey: (event: KeyboardEvent) => void;
  readonly input: () => void;
  readonly syncTargetTracking: () => void;

  /** Stores the localize controller the element created, so moved functions can read messages. */
  setLocalize(localize: LocalizeController): void {
    this.localize = localize;
  }

  constructor(host: TooltipGuideHost) {
    this.handleConditionSchedule = (): void => handleConditionSchedule(host);
    this.onKey = (event: KeyboardEvent): void => handleKey(host, event);
    this.input = (): void => handleInput(host);
    this.syncTargetTracking = (): void => syncTargetTracking(host);
  }
}

const INTERNALS = new WeakMap<object, TooltipGuideInternals>();

/** Returns the private state record of an element, creating it on first use. */
export function getTooltipGuideInternals(host: object): TooltipGuideInternals {
  let record = INTERNALS.get(host);
  if (!record) {
    record = new TooltipGuideInternals(host as TooltipGuideHost);
    INTERNALS.set(host, record);
  }
  return record;
}

/** Narrows a base-class `this` to the full element. */
export function getTooltipGuideHost(element: WarElement): TooltipGuideHost {
  return element as unknown as TooltipGuideHost;
}
