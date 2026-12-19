
export type WarPinInputType = 'numeric' | 'alphanumeric' | 'custom';

export type WarPinInputCase = 'preserve' | 'upper' | 'lower';

export type WarPinInputVariant = 'boxes' | 'single';

export type WarPinInputBackspace = 'back' | 'stay';

export type WarPinInputState = 'idle' | 'verifying' | 'success' | 'error';

export type WarPinInputErrorBehavior =
  'none' | 'shake' | 'clear' | 'shake-clear';

export type WarPinInputValidateOn = 'complete' | 'input' | 'blur' | 'submit';

export type WarPinInputPattern = 'otp' | 'pin' | 'verify' | 'key' | 'pairing';

export type WarPinInputSize = 'sm' | 'md' | 'lg';

export type WarPinInputShape = 'rounded' | 'square' | 'circle';

export type WarPinInputTabMode = 'group' | 'each';

export type WarPinInputCaret = 'line' | 'block' | 'underline' | 'hidden';

/** Detail of `war-change` and `war-complete`; the only events that carry the code. */
export interface WarPinInputValueDetail {
  value: string;
}

/** Detail of `war-reject`; never contains the refused text. */
export interface WarPinInputRejectDetail {
  reason: 'charset';
}
