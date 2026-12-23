export const DEFAULT_ROWS = 3;

export const MIN_SAFE_ROWS = 1;

export const MAX_SAFE_ROWS = 200;

export const MIN_SAFE_COLS = 1;

export const MAX_SAFE_COLS = 500;

export const KEYBOARD_RESIZE_STEP_PX = 16;

export const DEFAULT_WARN_THRESHOLD = 0.8;

export const DEFAULT_WORDS_PER_MINUTE = 200;

export const DEFAULT_DEBOUNCE_MS = 300;

export const MAX_HIGHLIGHT_MATCHES = 200;

export type WarTextAreaResize = 'vertical' | 'horizontal' | 'both' | 'none';

export type WarTextAreaWrap = 'soft' | 'hard' | 'off';

export type WarTextAreaLabelPlacement = 'above' | 'inside' | 'floating';

export type WarTextAreaEventSource =
  | 'user'
  | 'programmatic'
  | 'reset'
  | 'clear'
  | 'undo'
  | 'redo'
  | 'mention'
  | 'emoji'
  | 'snippet'
  | 'find-replace'
  | 'shortcut'
  | 'paste'
  | 'drop'
  | 'typography'
  | 'dictation';

export type WarTextAreaCountMode = 'grapheme' | 'codepoint' | 'utf16' | 'byte';

export type WarTextAreaLineLimitMode = 'block' | 'flag';

export type WarTextAreaValidateOn = 'input' | 'blur' | 'submit' | 'always';

export type WarTextAreaHighlightKind =
  'overflow' | 'error' | 'blocklist' | 'find' | 'find-current';

export interface WarTextAreaHighlightRange {
  start: number;
  end: number;
  label?: string;
}

export interface WarTextAreaRuleResult {
  valid: boolean;
  message?: string;
  suggestion?: string;
  highlights?: readonly WarTextAreaHighlightRange[];
}

export interface WarTextAreaValidatorRule {
  id?: string;
  pattern?: string | RegExp;
  mode?: 'match' | 'forbid' | 'require';
  validate?: (value: string) =>
    | boolean
    | {
        valid: boolean;
        highlights?: readonly WarTextAreaHighlightRange[];
      };
  message: string;
  suggestion?: string;
}

export type WarTextAreaValidatorFn = (
  value: string,
) => WarTextAreaRuleResult | string | boolean | null | undefined;

export type WarTextAreaValidator =
  WarTextAreaValidatorFn | WarTextAreaValidatorRule;

export type WarTextAreaAsyncValidator = (
  value: string,
  signal: AbortSignal,
) => Promise<WarTextAreaRuleResult | string | boolean | null | undefined>;

export interface WarTextAreaHighlightSegment {
  text: string;
  kind?: WarTextAreaHighlightKind;
}

export const RESIZE_VALUES = new Set<string>([
  'vertical',
  'horizontal',
  'both',
  'none',
]);

export const WRAP_VALUES = new Set<string>(['soft', 'hard', 'off']);

export const LABEL_PLACEMENTS = new Set<string>([
  'above',
  'inside',
  'floating',
]);

export const COUNT_MODE_ALIASES: Readonly<
  Record<string, WarTextAreaCountMode>
> = {
  grapheme: 'grapheme',
  graphemes: 'grapheme',
  codepoint: 'codepoint',
  codepoints: 'codepoint',
  utf16: 'utf16',
  chars: 'utf16',
  characters: 'utf16',
  byte: 'byte',
  bytes: 'byte',
};

export const VALIDATE_ON_VALUES = new Set<string>([
  'input',
  'blur',
  'submit',
  'always',
]);

export const utf8Encoder = new TextEncoder();
