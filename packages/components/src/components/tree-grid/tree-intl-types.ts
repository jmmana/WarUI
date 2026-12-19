import type { TemplateResult } from 'lit';

/** What every template receives besides its own facts. */
export interface TreeTemplateContext {
  readonly locale: string;
  readonly direction: 'ltr' | 'rtl';
  readonly messages: (
    key: string,
    vars?: Record<string, string | number>,
  ) => string;
}


export interface TreeIconContext {
  readonly row?: unknown;
  readonly level?: number;
  readonly expanded?: boolean;
  readonly loading?: boolean;
}

export type TreeIconSource =
  | string
  | ((context: TreeIconContext) => TemplateResult | string | Node)
  | {
      svg:
        string | ((context: TreeIconContext) => TemplateResult | string | Node);
      mirrorInRtl?: boolean;
    };


export type TreeMessageBundle = Record<string, string>;

export type TreeMessages = Record<string, string | TreeMessageBundle>;


export interface TreeIntlProps {
  messages?: TreeMessages;
  localeText?: Record<string, string>;
  messageFallback?: Record<string, string>;
  onMissingMessage?: (detail: { key: string; locale: string }) => void;
  timeZone?: string;
  calendar?: string;
  onDirectionChange?: (detail: {
    previous: 'ltr' | 'rtl';
    next: 'ltr' | 'rtl';
  }) => void;
  unstyled?: boolean;
  structuralStyles?: boolean;
  classNames?: Record<string, string>;
  levelTokens?: Record<number, Record<string, string>>;
  getRowTokens?: (context: {
    row: unknown;
    id: string;
    level: number;
  }) => Record<string, string> | undefined;
  levelTint?: number;
  rowClass?:
    | string
    | ((context: {
        row: unknown;
        id: string;
        level: number;
      }) => string | undefined);
  emptyTemplate?: (context: TreeTemplateContext) => TemplateResult | string;
  loadingTemplate?: (node: unknown) => TemplateResult | string;
  templateMemo?: boolean;
  icons?: Record<string, TreeIconSource>;
  iconRenderer?: (
    name: string,
    context: TreeIconContext,
  ) => TemplateResult | string | Node | undefined;
  forcedColorsPreview?: boolean;
  autoDensity?: boolean;
  onDensityChange?: (detail: {
    previous: string | undefined;
    next: string | undefined;
  }) => void;
  colorScheme?: 'light' | 'dark' | 'system';
  onThemeChange?: (detail: {
    previous: string;
    next: string;
    effective: 'light' | 'dark';
  }) => void;
  themeTokens?: Record<string, string>;
  bidiIsolation?: boolean;
  maxIndentLevel?: number;
  mirrorToggleIcons?: boolean;
  pluralRules?: (n: number, locale: string) => string;
  messageArgs?: Record<string, string | number>;
  onLocaleChange?: (detail: { previous: string; next: string }) => void;
}
