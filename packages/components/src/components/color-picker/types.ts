import type { WarColorPickerColor } from './color.js';
import type { TemplateResult as WarColorPickerTemplateResult } from 'lit';
import type { WarColorPickerValue, WarColorPickerFormat } from './color.js';
export type { TemplateResult as WarColorPickerTemplateResult } from 'lit';
export type WarColorPickerDisplayMode =
  'inline' | 'popover' | 'dropdown' | 'modal' | 'bottom-sheet';
export type WarColorPickerCommitMode = 'live' | 'confirm';
export type WarColorPickerTrigger = 'swatch' | 'input' | 'custom';
export type WarColorPickerSize = 'compact' | 'default' | 'expanded';
export type WarColorPickerVariant = 'square' | 'wheel' | 'triangle' | 'ring';
export type WarColorPickerTriangleRotation = 'follow' | 'fixed';
export type WarColorPickerOrientation = 'horizontal' | 'vertical';
export type WarColorPickerPosition = 'bottom' | 'top' | 'start' | 'end';
export type WarColorPickerPanel =
  | 'area'
  | 'hue'
  | 'alpha'
  | 'preview'
  | 'inputs'
  | 'eyedropper'
  | 'swatches'
  | 'insights'
  | 'gradient';
export type WarColorPickerOpenReason =
  'trigger' | 'escape' | 'outside' | 'programmatic' | 'select';
export interface WarColorPickerOpenChange {
  open: boolean;
  reason: WarColorPickerOpenReason;
}
export interface WarColorPickerValueEvent {
  value: string;
  format: WarColorPickerFormat;
}
export interface WarColorPickerSlotContext {
  value: string;
  open: boolean;
  setValue: (value: WarColorPickerValue) => void;
}
export type WarColorPickerRenderer = (
  context: WarColorPickerSlotContext,
) => WarColorPickerTemplateResult;
export type WarColorPickerPanelSlots = Partial<
  Record<WarColorPickerPanel, WarColorPickerRenderer>
>;
export type WarColorPickerParser = (
  text: string,
) => WarColorPickerValue | undefined;
export type WarColorPickerValueCallback = (
  event: WarColorPickerValueEvent,
) => void;
export interface WarColorPickerTriggerProps {
  'aria-haspopup': 'dialog';
  'aria-expanded': 'true' | 'false';
  'aria-controls': string;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
}

export type WarColorPickerAnchorElement = HTMLElement;
export type WarColorPickerSheetHeight = 'auto' | 'half' | 'full';
export type WarColorPickerSide = 'top' | 'bottom' | 'start' | 'end';
export type WarColorPickerPlacement =
  | WarColorPickerSide
  | `${WarColorPickerSide}-start`
  | `${WarColorPickerSide}-end`;
export type WarColorPickerPortalTarget = 'viewport' | 'inline';
export type WarColorPickerAxisLockModifier = 'Shift' | 'Alt' | 'none';
export interface WarColorPickerPalette {
  id: string;
  name: string;
  swatches?: (string | WarColorPickerColor)[];
  tokens?: Record<string, string> | string[];
  scale?: Record<string, Record<string, string | WarColorPickerColor>>;
}
export type WarColorPickerAdaptiveRules = Readonly<
  Record<string, WarColorPickerDisplayMode>
>;

export interface WarColorPickerStopInput {
  color: string | WarColorPickerColor;
  position: number;
  end?: number;
  locked?: boolean;
  lockPosition?: boolean;
}
export interface WarColorPickerSlot {
  id: string;
  label?: string;
  value?: string;
  allowedModes?: ('solid' | 'gradient')[];
}
