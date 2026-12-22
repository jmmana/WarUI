import { handleChartFocus, handleChartPointer, handleSlotChange } from './tooltip-chart-binding.js';
import {
  handleActionClick,
  handlePanelKeydown,
  syncContentPresentation,
  toggleExpanded,
} from './tooltip-content-presentation.js';
import { handleFieldBlur } from './tooltip-delegation.js';
import { handleKeydown, handleScroll } from './tooltip-dismissal.js';
import type { TooltipHost } from './tooltip-host.js';
import type { TooltipInternals } from './tooltip-internals-types.js';
import { TooltipLoading } from './tooltip-loading.js';
import { handleTriggerEnter } from './tooltip-opening.js';
import {
  handleTriggerBlur,
  handleClick,
  handleContextMenu,
  handleTipEnter,
  focusTrigger,
  handleTipLeave,
  handleTriggerLeave,
  handleOutsidePointer,
  handlePointerCancel,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
} from './tooltip-pointer.js';
import { TooltipPosition } from './tooltip-position.js';
import { handleLayoutChange } from './tooltip-positioning-state.js';
import { handleProviderUpdate } from './tooltip-provider.js';
import { TooltipReliability } from './tooltip-reliability.js';
import { syncText } from './tooltip-text-sync.js';
import { TooltipThemeController } from './tooltip-theme.js';
import type { WarTooltip } from './war-tooltip.js';

export type { TooltipInternals } from './tooltip-internals-types.js';

let descriptionId = 0;

const INTERNALS = new WeakMap<object, TooltipInternals>();

/** Returns the private state of one element, creating it on first use. @exception default-path */
export function getTooltipInternals(element: object): TooltipInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createTooltipInternals(element);
    INTERNALS.set(element, state);
  }
  return state;
}

/** Creates the source, binding and timer state of one tooltip. @exception default-path */
function createStateFields(): Pick<TooltipInternals, 'provider' | 'stopProvider' | 'ownOpenDelay' | 'ownCloseDelay' | 'ownPlacement' | 'ownMaxWidth' | 'delegation' | 'delegateRoot' | 'delegateSource' | 'delegateSelector' | 'chartPoint' | 'nativeTitle' | 'feedback' | 'feedbackTimer' | 'positionDetail' | 'text' | 'stats' | 'open' | 'visible' | 'emitting' | 'stateRevision' | 'source' | 'listener' | 'binding' | 'sourceObserver' | 'layoutObserver' | 'contentObserver' | 'targetObserver' | 'description' | 'described'> {
  return {
    provider: undefined,
    stopProvider: undefined,
    ownOpenDelay: undefined,
    ownCloseDelay: undefined,
    ownPlacement: undefined,
    ownMaxWidth: undefined,
    delegation: undefined,
    delegateRoot: undefined,
    delegateSource: undefined,
    delegateSelector: '',
    chartPoint: undefined,
    nativeTitle: undefined,
    feedback: '',
    feedbackTimer: undefined,
    positionDetail: null,
    text: '',
    stats: { opens: 0, byCause: {} },
    open: false,
    visible: false,
    emitting: false,
    stateRevision: 0,
    source: undefined,
    listener: undefined,
    binding: undefined,
    sourceObserver: undefined,
    layoutObserver: undefined,
    contentObserver: undefined,
    targetObserver: undefined,
    description: undefined,
    described: undefined,
  };
}

/** Creates the content, announcement and press state of one tooltip. @exception default-path */
function createContentFields(): Pick<TooltipInternals, 'ariaExpanded' | 'releaseGroup' | 'timer' | 'pressTimer' | 'press' | 'suppressClickUntil' | 'recentTouch' | 'overTrigger' | 'overTip' | 'focused' | 'pinned' | 'usingPopover' | 'asyncContent' | 'asyncError' | 'actionFeedback' | 'asyncLoader' | 'loadController' | 'loadRevision' | 'expanded' | 'labelled' | 'warnedName' | 'announcements' | 'pending' | 'returning' | 'announceTimer' | 'summary' | 'snapshot' | 'cachedContent' | 'langOwned' | 'seenLocale'> {
  return {
    ariaExpanded: null,
    releaseGroup: undefined,
    timer: undefined,
    pressTimer: undefined,
    press: undefined,
    suppressClickUntil: -Infinity,
    recentTouch: -Infinity,
    overTrigger: false,
    overTip: false,
    focused: false,
    pinned: false,
    usingPopover: false,
    asyncContent: '',
    asyncError: '',
    actionFeedback: '',
    asyncLoader: undefined,
    loadController: undefined,
    loadRevision: 0,
    expanded: false,
    labelled: undefined,
    warnedName: false,
    announcements: [],
    pending: new Map<'open' | 'content', string>(),
    returning: false,
    announceTimer: undefined,
    summary: '',
    snapshot: undefined,
    cachedContent: undefined,
    langOwned: false,
    seenLocale: undefined,
  };
}

/** Creates the bound event handlers of one tooltip. @exception default-path */
function createHandlers(element: object): Pick<TooltipInternals, 'providerUpdated' | 'fieldBlur' | 'chartPointer' | 'chartFocus' | 'onSlotChange' | 'toggleExpanded' | 'onActionClick' | 'onPanelKeydown' | 'layoutChanged' | 'enterTrigger' | 'leaveTrigger' | 'enterTip' | 'leaveTip' | 'focusTrigger' | 'blurTrigger' | 'click' | 'pointerDown' | 'pointerMove' | 'pointerUp' | 'pointerCancel' | 'contextMenu' | 'outside' | 'key' | 'scroll'> {
  const host = (element as unknown as TooltipHost);
  return {
    providerUpdated: (): void => handleProviderUpdate(host),
    fieldBlur: (event: FocusEvent): void => handleFieldBlur(host, event),
    chartPointer: (event: PointerEvent): void => handleChartPointer(host, event),
    chartFocus: (event: FocusEvent): void => handleChartFocus(host, event),
    onSlotChange: (): void => handleSlotChange(host),
    toggleExpanded: (event: Event): void => toggleExpanded(host, event),
    onActionClick: (event: MouseEvent): void => handleActionClick(host, event),
    onPanelKeydown: (event: KeyboardEvent): void => handlePanelKeydown(host, event),
    layoutChanged: (): void => handleLayoutChange(host),
    enterTrigger: (event: PointerEvent): void => handleTriggerEnter(host, event),
    leaveTrigger: (event: PointerEvent): void => handleTriggerLeave(host, event),
    enterTip: (event: PointerEvent): void => handleTipEnter(host, event),
    leaveTip: (event: PointerEvent): void => handleTipLeave(host, event),
    focusTrigger: (event: FocusEvent): void => focusTrigger(host, event),
    blurTrigger: (event: FocusEvent): void => handleTriggerBlur(host, event),
    click: (event: MouseEvent): void => handleClick(host, event),
    pointerDown: (event: PointerEvent): void => handlePointerDown(host, event),
    pointerMove: (event: PointerEvent): void => handlePointerMove(host, event),
    pointerUp: (event: PointerEvent): void => handlePointerUp(host, event),
    pointerCancel: (event: PointerEvent): void => handlePointerCancel(host, event),
    contextMenu: (event: MouseEvent): void => handleContextMenu(host, event),
    outside: (event: PointerEvent): void => handleOutsidePointer(host, event),
    key: (event: KeyboardEvent): void => handleKeydown(host, event),
    scroll: (event: Event): void => handleScroll(host, event),
  };
}

/** Creates the private state with the same initial values the fields had. @exception default-path */
function createTooltipInternals(element: object): TooltipInternals {
  const host = (element as unknown as TooltipHost);
  const state: TooltipInternals = {
    rel: new TooltipReliability(
  (element as WarTooltip),
  (key, values) => host.localize.message(key, values),
  () => state.text,
),
    skeleton: new TooltipLoading(
  () => {
    syncText(host);
    syncContentPresentation(host);
    state.position.refresh();
  },
  () => state.rel.clock,
),
    theme: new TooltipThemeController((element as WarTooltip)),
    describedId: `war-tooltip-description-${++descriptionId}`,
    position: new TooltipPosition((element as WarTooltip)),
    ...createStateFields(),
    ...createContentFields(),
    ...createHandlers(element),
  };
  return state;
}
