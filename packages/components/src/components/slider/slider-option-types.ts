export type WarSliderValueType = 'number' | 'date' | 'time' | 'duration';

export type WarSliderDisplayAs = 'value' | 'percentage' | 'relative';

export type WarSliderOrientation = 'horizontal' | 'vertical';

export type WarSliderSize = 'sm' | 'md' | 'lg';

export type WarSliderDensity =
  | 'default'
  | 'compact'
  | 'comfortable'
  | 'spacious';

export type WarSliderVariant = 'filled' | 'outlined' | 'minimal';

export type WarSliderThumbShape = 'circle' | 'square' | 'pill' | 'diamond' | 'bar';

export type WarSliderLabelPosition = 'top' | 'bottom' | 'start' | 'end';

export type WarSliderShape = 'linear' | 'arc' | 'circle';

export type WarSliderPopoverPlacement = 'bottom' | 'top' | 'start' | 'end';

export type WarSliderTrackImagePreset = 'hue' | 'opacity' | 'checkerboard';

export type WarSliderTouchAction = 'auto' | 'pan-y' | 'pan-x' | 'none';

export type WarSliderWheelModifier = 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';

export type WarSliderValueBubble = 'auto' | 'always' | 'never';

export type WarSliderStepMode = 'normal' | 'fine' | 'coarse';

export type WarSliderScale = 'linear' | 'log' | 'power' | 'custom';

export type WarSliderGradient =
  | 'none'
  | 'temperature'
  | 'spectrum'
  | 'semantic'
  | 'accent';

export type WarSliderFillMode = 'start' | 'origin' | 'none';

export type WarSliderZoneTone =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

export type WarSliderMarkerKind = 'default' | 'recommended' | 'reference';

export type WarSliderAxis = 'none' | 'number' | 'date' | 'time' | 'datetime';

export type WarSliderReadoutPosition =
  | 'none'
  | 'start'
  | 'end'
  | 'top'
  | 'bottom';

export type WarSliderTickPosition = 'below' | 'above';

export type WarSliderNotation =
  | 'standard'
  | 'compact'
  | 'scientific'
  | 'engineering';

export type WarSliderKeyAction =
  | 'increment'
  | 'decrement'
  | 'pageUp'
  | 'pageDown'
  | 'min'
  | 'max'
  | 'reset'
  | 'dismiss'
  | 'tooltip';

export type WarSliderKeymap = Partial<Record<string, WarSliderKeyAction>>;

export type WarSliderAnnounceLevel = 'off' | 'minimal' | 'normal' | 'verbose';

export type WarSliderTextAlternative = 'sr-only' | 'visible' | 'hidden';

export type WarSliderForcedColors = 'auto' | 'active' | 'none';

export type WarSliderMotion = 'auto' | 'reduce' | 'full';

export type WarSliderTouchTargets = 'auto' | 'comfortable' | 'large';


export interface WarSliderKeymapEntry {
  key: string;
  action: string;
  description: string;
}


export interface WarSliderItemSemantics {
  index: number;
  posinset: number;
  setsize: number;
  role: string;
  name: string;
  value: string;
  rawValue: number;
  selected: boolean;
  disabled: boolean;
  hidden: boolean;
}


export type WarSliderAnnouncementCategory =
  | 'value'
  | 'error'
  | 'status'
  | 'custom';


export interface WarSliderAnnouncementEntry {
  category: WarSliderAnnouncementCategory;
  text: string;
}


export interface WarSliderScaleFn {
  toPosition: (value: number, min: number, max: number) => number;
  fromPosition: (position: number, min: number, max: number) => number;
}


export interface WarSliderZone {
  from: number | string | Date;
  to: number | string | Date;
  label?: string;
  tone?: WarSliderZoneTone;
}


export interface NormalizedSliderZone {
  from: number;
  to: number;
  label: string;
  tone: WarSliderZoneTone;
}


export interface WarSliderMarker {
  value: number | string | Date;
  label?: string;
  snap?: boolean;
  kind?: WarSliderMarkerKind;
}


export interface NormalizedSliderMarker {
  rawValue: number;
  label: string;
  snap: boolean;
  kind: WarSliderMarkerKind;
}


export interface WarSliderTick {
  rawValue: number;
  percent: number;
  major: boolean;
  label: string;
  showLabel: boolean;
}


export interface WarSliderPreviewItem {
  label?: string;
  value?: number;
  image?: string;
}


/** Lit attribute converter for `ticks` (boolean or numeric interval). */
export const ticksConverter = {
  fromAttribute: (value: string | null): number | boolean | null => {
    if (value === null) return null;
    const trimmed = value.trim().toLowerCase();
    if (trimmed === '' || trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    const num = Number(trimmed);
    return Number.isFinite(num) && num > 0 ? num : null;
  },
  toAttribute: (value: number | boolean | null): string | null => {
    if (value === null || value === false) return null;
    if (value === true) return '';
    return String(value);
  },
};


export interface WarSliderMark {
  value: number | string | Date;
  label?: string;
}


export interface NormalizedSliderMark {
  rawValue: number;
  label: string;
}


export const DEFAULT_SLIDER_KEYMAP: Readonly<Record<string, WarSliderKeyAction>> = {
  ArrowRight: 'increment',
  ArrowLeft: 'decrement',
  ArrowUp: 'increment',
  ArrowDown: 'decrement',
  PageUp: 'pageUp',
  PageDown: 'pageDown',
  Home: 'min',
  End: 'max',
};


export interface WarSliderStop {
  key?: string | number;
  value?: string | number;
  label?: string;
  [prop: string]: unknown;
}


export interface NormalizedSliderStop {
  index: number;
  key: string | number;
  label: string;
}


export interface ResolvedBounds {
  min: number;
  max: number;
  reversedBounds: boolean;
}


export interface SnapResult {
  value: number;
  clamped: boolean;
  bound: 'min' | 'max' | null;
}
