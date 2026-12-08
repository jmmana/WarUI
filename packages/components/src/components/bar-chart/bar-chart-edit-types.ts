/** Public types of value editing and category reordering. */
export interface WarBarChartEditContext {
  category: string;
  series: string;
  datum: unknown;
  value: number;
  previous: number;
}

export type WarBarChartValidation =
  boolean | number | { reject: true; message?: string } | undefined | void;

export interface WarBarChartEditing {
  enabled?: boolean;
  /** Which bars can be edited; `series[].editable: false` also locks. */
  editable?: (datum: unknown, series: string) => boolean;
  dragHandle?: boolean;
  dragHandleSize?: number;
  /** SVG path of a custom handle centred on 0,0. */
  handlePath?: string;
  dragTooltip?: boolean;
  dragTooltipFormatter?: (context: WarBarChartEditContext) => string;
  min?: number;
  max?: number;
  bounds?: (datum: unknown, series: string) => { min?: number; max?: number };
  step?: number;
  largeStep?: number;
  precision?: number;
  /** Key that turns snapping off while held. Default `alt`. */
  snapModifierKey?: 'alt' | 'shift' | 'ctrl';
  snapTargets?: number[];
  snapToGridlines?: boolean;
  /** Pixels within which a target attracts the value. Default 8. */
  snapThreshold?: number;
  keyboard?: boolean;
  inlineEditor?: boolean;
  inlineEditorTrigger?: 'enter' | 'dblclick' | 'both';
  parseValue?: (text: string) => number;
  validate?: (
    context: WarBarChartEditContext,
  ) => WarBarChartValidation | Promise<WarBarChartValidation>;
  validationTimeout?: number;
  /** `controlled` only proposes changes; the app sets `data`. */
  dataMode?: 'controlled' | 'uncontrolled';
  history?: boolean;
  historyLimit?: number;
  historyShortcuts?: boolean;
  /** Merges auto-repeated key presses into one undo step. Default true. */
  keyRepeatGrouping?: boolean;
  reorderable?: boolean;
  keyboardReorder?: boolean;
  locked?: string[];
  canReorder?: (category: string, to: number) => boolean;
  stackEditMode?: 'grow' | 'redistribute' | 'neighbor';
  segmentMin?: number;
  stackTotalLock?: boolean;
  bulkEditMode?: 'delta' | 'percent';
  /** False stops values at zero. Default true. */
  allowNegative?: boolean;
  touchActivation?: 'immediate' | 'longPress';
  longPressDelay?: number;
  touchHitSlop?: number;
  dragAxisMode?: 'fixed' | 'expandLive' | 'expandOnRelease';
  axisExpandStep?: number;
  announcements?: boolean;
  announcementTemplates?: Partial<
    Record<
      | 'commit'
      | 'reject'
      | 'undo'
      | 'redo'
      | 'pick'
      | 'move'
      | 'drop'
      | 'cancel',
      string
    >
  >;
  trackChanges?: boolean;
  showOriginalGhost?: boolean;
}

export interface WarBarChartChange {
  category: string;
  series: string;
  previous: number;
  value: number;
}
