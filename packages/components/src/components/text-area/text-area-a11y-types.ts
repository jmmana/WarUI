export type WarTextAreaAnnounceLevel = 'off' | 'brief' | 'verbose';

export type WarTextAreaTextAlternativeMode = 'hidden' | 'assistive' | 'visible';

export type WarTextAreaMotionMode = 'auto' | 'reduce' | 'full';

export interface WarTextAreaKeyBinding {
  readonly id: string;
  readonly keys: readonly string[];
  readonly action: string;
  readonly description: string;
  readonly pointerAction?: string;
  readonly note?: string;
}

export interface WarTextAreaKeyboardAlternative {
  readonly id: string;
  readonly pointerAction: string;
  readonly keys: readonly string[];
  readonly buttonLabel?: string;
  readonly steps: readonly string[];
  readonly label: string;
}

export interface WarTextAreaLineItem {
  readonly index: number;
  readonly lineNumber: number;
  readonly name: string;
  readonly value: string;
  readonly length: number;
  readonly position: number;
  readonly setSize: number;
  readonly role: 'listitem';
  readonly active: boolean;
  readonly invalid: boolean;
  readonly level: number;
  readonly group?: string;
  readonly state: 'normal' | 'warning' | 'error' | 'empty';
  readonly hidden?: boolean;
}

export interface WarTextAreaChangeSnapshot {
  readonly value: string;
  readonly lines: readonly string[];
  readonly charCount: number;
  readonly lineCount: number;
  readonly error: string;
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly attachmentsCount: number;
}

export const ANNOUNCE_GROUP_MS = 145;

export const MAX_DESCRIBE_PREVIEW_CHARS = 160;

export const MAX_WINDOWED_LINE_ITEMS = 100;

export const MAX_LISTED_LINE_CHANGES = 3;

/** Normalize announce level for the text area. @exception default-path */
export function resolveAnnounceLevel(value: unknown): WarTextAreaAnnounceLevel {
  if (value === 'off' || value === 'verbose' || value === 'brief') {
    return value;
  }
  return 'brief';
}

/** Normalize text alternative mode for the text area. @exception default-path */
export function resolveTextAlternativeMode(
  value: unknown,
): WarTextAreaTextAlternativeMode {
  if (value === 'visible' || value === 'assistive' || value === 'hidden') {
    return value;
  }
  if (value === 'sr-only') return 'assistive';
  return 'hidden';
}

/** Normalize motion mode for the text area. @exception default-path */
export function resolveMotionMode(value: unknown): WarTextAreaMotionMode {
  if (value === 'reduce' || value === 'full' || value === 'auto') {
    return value;
  }
  return 'auto';
}
