export type WarTextAreaSize = 'sm' | 'md' | 'lg';

export type WarTextAreaDensity = 'compact' | 'comfortable' | 'spacious';

export type WarTextAreaVariant =
  'outlined' | 'filled' | 'underline' | 'borderless';

export type WarTextAreaScrollbar = 'auto' | 'styled' | 'native' | 'hidden';

export type WarTextAreaToolbarPosition = 'header' | 'footer' | 'both';

export type WarTextAreaToolbarAction =
  | 'bold'
  | 'italic'
  | 'code'
  | 'link'
  | 'clear'
  | 'copy'
  | 'fullscreen'
  | 'undo'
  | 'redo'
  | 'find'
  | 'custom';

export interface WarTextAreaToolbarItem {
  id: string;
  label: string;
  icon?: string;
  text?: string;
  kind?: 'button' | 'toggle' | 'divider' | 'label';
  pressed?: boolean;
  disabled?: boolean;
  shortcut?: string;
  action?: WarTextAreaToolbarAction;
  onClick?: (area: unknown) => void;
}

export interface WarTextAreaToolbarConfig {
  position?: WarTextAreaToolbarPosition;
  items?: readonly WarTextAreaToolbarItem[];
  footerItems?: readonly WarTextAreaToolbarItem[];
}

export type WarTextAreaHighlightToken =
  | 'keyword'
  | 'mention'
  | 'hashtag'
  | 'string'
  | 'number'
  | 'operator'
  | 'comment'
  | 'url'
  | 'accent';

export type WarTextAreaHighlightDecoration =
  'underline' | 'dashed' | 'pill' | 'none';

export interface WarTextAreaHighlightRule {
  id?: string;
  pattern: string | RegExp;
  token?: WarTextAreaHighlightToken;
  label?: string;
  decoration?: WarTextAreaHighlightDecoration;
}

export interface WarTextAreaSyntaxSpan {
  start: number;
  end: number;
  token?: WarTextAreaHighlightToken;
  label?: string;
  decoration?: WarTextAreaHighlightDecoration;
}

export type WarTextAreaHighlightFn = (
  text: string,
) => readonly WarTextAreaSyntaxSpan[];

export type WarTextAreaHighlightInput =
  | readonly WarTextAreaHighlightRule[]
  | WarTextAreaHighlightFn
  | boolean
  | string
  | undefined;

export interface WarTextAreaSyntaxSegment {
  text: string;
  token?: WarTextAreaHighlightToken;
  decoration?: WarTextAreaHighlightDecoration;
  label?: string;
}

export interface WarTextAreaGutterMarker {
  label?: string;
  tone?: 'info' | 'warning' | 'error' | 'success';
  symbol?: string;
}

export interface WarTextAreaGutterLine {
  lineNumber: number;
  text: string;
  marker?: WarTextAreaGutterMarker;
}

export type WarTextAreaSendOnEnter =
  'enter' | 'mod-enter' | 'ctrl-enter' | 'meta-enter' | 'shift-enter' | 'none';

export interface WarTextAreaAttachment {
  id: string;
  name: string;
  size: number;
  type?: string;
  file?: File;
  previewUrl?: string;
  alt?: string;
  status?: 'pending' | 'uploading' | 'uploaded' | 'error';
  error?: string;
  inlineMarker?: string;
}
