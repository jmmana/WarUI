export type WarModalReason =
  | 'api'
  | 'escape'
  | 'backdrop'
  | 'close-button'
  | 'action'
  | 'submit'
  | 'timeout'
  | 'back'
  | 'swipe';

export interface WarModalMedia {
  src: string;
  alt: string;
  caption?: string;
  type?: 'image' | 'video';
}

export interface WarModalButton {
  value: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  /** Tooltip shown on hover and focus. */
  hint?: string;
  disabled?: boolean;
  /** Only emit `war-action`. */
  keepOpen?: boolean;
}

export interface WarModalOpenChangeDetail {
  open: boolean;
  reason: WarModalReason;
  returnValue: string;
}
