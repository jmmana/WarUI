import type { Placement } from '@floating-ui/dom';

export type WarPopoverPlacement = Placement;

export type WarPopoverReason =
  | 'api'
  | 'click'
  | 'hover'
  | 'focus'
  | 'longpress'
  | 'contextmenu'
  | 'selection'
  | 'keyboard'
  | 'load'
  | 'escape'
  | 'outside'
  | 'blur'
  | 'scroll'
  | 'close-button'
  | 'action'
  | 'select'
  | 'confirm'
  | 'cancel'
  | 'timeout'
  | 'group'
  | 'swipe';

export type WarPopoverVariant =
  | 'default'
  | 'tooltip'
  | 'hovercard'
  | 'confirm'
  | 'menu'
  | 'help'
  | 'notice'
  | 'validation';

export type WarPopoverPattern = 'none' | 'menu' | 'listbox';

export type WarPopoverPicker = 'none' | 'color' | 'date' | 'number';

export type WarPopoverSize = 'sm' | 'md' | 'lg';

export type WarPopoverElevation = 'default' | 'flat' | 'raised' | 'outline';

export type WarPopoverSeverity =
  'none' | 'info' | 'success' | 'warning' | 'danger';

export type WarPopoverShape =
  'rounded' | 'square' | 'pill' | 'bubble' | 'ticket';

export type WarPopoverTheme = 'auto' | 'light' | 'dark' | 'high-contrast';

export type WarPopoverMotion = 'auto' | 'reduce' | 'full';

export type WarPopoverAnnounce = 'off' | 'polite' | 'assertive';

export type WarPopoverDock =
  'none' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export interface WarPopoverPoint {
  x: number;
  y: number;
}

export interface WarPopoverRect extends WarPopoverPoint {
  width: number;
  height: number;
}

export interface WarPopoverItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface WarPopoverAction {
  id: string;
  label: string;
  severity?: 'primary' | 'danger';
  /** Keep the popover open after the action. */
  keepOpen?: boolean;
  run?: () => unknown;
}

export interface WarPopoverStep {
  anchor: string | Element;
  heading?: string;
  content: string;
}

export interface WarPopoverOpenChangeDetail {
  open: boolean;
  reason: WarPopoverReason;
}

export interface WarPopoverState {
  open: boolean;
  placement: string;
  loading: boolean;
  error: string;
  step: number;
  pinned: boolean;
}

export interface WarPopoverStats {
  opens: number;
  closes: number;
  openMs: number;
  reasons: Record<string, number>;
}
