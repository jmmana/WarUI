/** The typed event catalogue of the date-time picker, sent as `war-picker-*` events. */

/** Who triggered an event. */
export type WarDateTimeSource = 'pointer' | 'keyboard' | 'touch' | 'api' | 'prop' | 'system';

/** The reasons of each event; one name never means two things. */
export interface WarDateTimeReasons {
  change: 'selection' | 'typing' | 'paste' | 'clear' | 'api' | 'commit' | 'reset' | 'normalize' | 'external-update' | 'range-complete';
  input: 'text-edit' | 'segment-edit' | 'clear' | 'controlled-revert' | 'external-override';
  accept: 'confirm-button' | 'enter-key' | 'auto-close-selection' | 'shortcut';
  open: 'trigger-click' | 'keyboard-shortcut' | 'input-focus' | 'api';
  close: 'selection' | 'confirm-button' | 'cancel-button' | 'escape-key' | 'keyboard-shortcut' | 'outside-click' | 'blur' | 'api' | 'unmount' | 'anchor-hidden' | 'trigger-click';
  focus: 'focus-in';
  blur: 'focus-out' | 'window-blur';
  viewChange: 'header-click' | 'auto-advance' | 'keyboard' | 'api' | 'open-reset' | 'config-change';
  monthNavigate: 'arrow-button' | 'page-key' | 'focus-crossing' | 'swipe' | 'api' | 'year-month-selection';
  error: 'validation' | 'config-change' | 'async-validation';
  rangeProgress: 'pick' | 'hover' | 'cancel' | 'clear';
  beforeOpen: WarDateTimeReasons['open'];
  beforeClose: WarDateTimeReasons['close'];
  beforeChange: WarDateTimeReasons['change'];
}

export type WarDateTimeEventType = keyof WarDateTimeReasons;
/** The reason literals of one event type. */
export type WarDateTimeReason<T extends WarDateTimeEventType> = WarDateTimeReasons[T];

/** The codes of `error`; widen `WarDateTimeCustomErrors` by declaration merging. */
export interface WarDateTimeCustomErrors {
  custom: true;
}
export type WarDateTimeErrorCode =
  | 'invalidDate' | 'minDate' | 'maxDate' | 'disabledDate' | 'minTime' | 'maxTime' | 'required'
  | keyof WarDateTimeCustomErrors;

/** Fields every catalogue event carries. */
export interface WarDateTimeCatalogueBase<T extends WarDateTimeEventType> {
  type: T;
  source: WarDateTimeSource;
  reason: WarDateTimeReason<T>;
  timestamp: number;
  instanceId: string;
  nativeEvent: Event | null;
  /** 0 for a person; one more for each method call made inside a handler. */
  depth: number;
}

/** Fields of the `before*` events. */
export interface WarDateTimeCancelable {
  readonly cancelable: boolean;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

/** What each event adds to the base fields; `V` is the value type of the picker. */
export interface WarDateTimePayloads<V> {
  change: { value: V | null; previousValue: V | null; adjusted?: boolean; proposedValue?: unknown };
  input: { text: string; parsedValue: Date | null; isComplete: boolean; segment: string | undefined };
  accept: { value: V | null; valueChanged: boolean };
  open: object;
  close: { committed: boolean };
  focus: { target: string; relatedTarget: EventTarget | null };
  blur: { target: string; relatedTarget: EventTarget | null };
  viewChange: { view: string; previousView: string };
  monthNavigate: { month: string; previousMonth: string; direction: 'forward' | 'backward' | 'jump'; visibleRange: { start: string; end: string } };
  error: { error: WarDateTimeErrorCode | null; previousError: WarDateTimeErrorCode | null; value: V | null };
  rangeProgress: { phase: 'start-selected' | 'preview' | 'end-selected' | 'swapped' | 'reset'; start: string | null; end: string | null; nextEndpoint: 'start' | 'end'; hoverDate: string | null };
  beforeOpen: WarDateTimeCancelable;
  beforeClose: WarDateTimeCancelable;
  beforeChange: WarDateTimeCancelable & { proposedValue: unknown; setValue(value: unknown): void };
}

/** Event name to payload. */
export type WarDateTimePickerEventMap<V = unknown> = {
  [T in WarDateTimeEventType]: WarDateTimeCatalogueBase<T> & WarDateTimePayloads<V>[T];
};

/** Every catalogue event, discriminated by `type`. */
export type WarDateTimePickerEvent<V = unknown> = WarDateTimePickerEventMap<V>[WarDateTimeEventType];

/** The value type of a range picker: pass it as `V`. Either end may be open. */
export interface WarDateTimeRangeValue<V = string> {
  start: V | null;
  end: V | null;
}
