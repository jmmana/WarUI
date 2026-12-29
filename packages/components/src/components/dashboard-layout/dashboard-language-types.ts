import type { Message } from '@warlockcode/warui-core';
import type { DashboardItem } from './dashboard-layout-types.js';

/** A text of the catalog: a template, a plural by category, or a function. */
export type DashboardMessage =
  | Message
  | ({ other: string } & Partial<
      Record<'zero' | 'one' | 'two' | 'few' | 'many' | `=${number}`, string>
    >)
  | ((values: Record<string, unknown>, locale: string) => string);

export type DashboardCatalog = Record<string, DashboardMessage | undefined>;

export type DashboardMessageCategory =
  'chrome' | 'tooltip' | 'announcement' | 'aria';

export type DashboardMessageSource =
  'adapter' | 'override' | 'base' | 'fallback' | 'missing';

export interface DashboardSizeIndicator {
  /** @default 'cells' */
  unit?: 'cells' | 'px' | 'percent';
}

export interface DashboardLanguageOptions {
  /** Texts laid over the active catalog, key by key. */
  messages?: DashboardCatalog;
  /** Used for a key the active catalog does not have. */
  fallbackMessages?: DashboardCatalog;
  /** `replace` leaves the registered texts of the locale out. @default 'merge' */
  mergeStrategy?: 'merge' | 'replace';
  /** Whole catalogs by tag, such as `pt-BR` and `pt`. */
  catalogs?: Record<string, DashboardCatalog>;
  /** Locales tried after the active one: a list, or "after this one, that one". */
  fallbackLocales?: readonly string[] | Readonly<Record<string, string>>;
  /** What a key without a text in the active locale shows. @default 'fallback' */
  missingMessageStrategy?: 'fallback' | 'key' | 'marker';
  onMissingMessage?: (key: string, locale: string) => void;
  /** Sends every string to your own translator; `messages` are then ignored. */
  translate?: (
    key: string,
    params: Record<string, unknown>,
    defaultText: string,
    locale: string,
  ) => unknown;
  /** Wraps inserted texts in first-strong isolates; `false`, or names to leave bare. @default true */
  bidiIsolateParams?: boolean | { except: readonly string[] };
  /** Switches the direction together with the locale. */
  coupleDirection?: boolean;
  /** `auto` follows the container. Unset leaves the element as it is. */
  dir?: 'ltr' | 'rtl' | 'auto';
  /** @default 'visual' */
  keyboardArrowMapping?: 'visual' | 'logical';
  /** Changes what is said; `false` or an empty string says nothing. */
  onAnnounce?: (text: string) => string | false | void;
  muteAnnouncements?: boolean;
  /** @default 'polite' */
  announcementPoliteness?: 'polite' | 'assertive';
  /** @default true */
  showShortcutHints?: boolean;
  /** Overrides the `dashTipShortcut` template: `{text}` and `{keys}`. */
  tooltipShortcutFormat?: string;
  /** Shows the size of a panel while it is resized. */
  sizeIndicator?: boolean | DashboardSizeIndicator;
  numberFormatOptions?: Intl.NumberFormatOptions;
  numberingSystem?: string;
  /** Isolates titles in their own direction. @default true */
  bidiIsolation?: boolean;
  /** @default 'ellipsis' */
  titleOverflow?: 'ellipsis' | 'wrap' | 'fade';
  /** Lines of a wrapped title, 1 to 3. @default 2 */
  titleMaxLines?: number;
  /** `auto` shortens header actions to icons only when they do not fit. @default 'auto' */
  actionLabelMode?: 'auto' | 'icon' | 'label';
  /** Moves actions that still do not fit into a menu. @default true */
  headerActionsOverflow?: boolean;
}

/** A panel given by physical coordinates, as older layouts were saved. */
export interface DashboardPhysicalItem {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DashboardLayoutDocument {
  version: 1;
  columns: number;
  items: Pick<DashboardItem, 'id' | 'x' | 'y' | 'w' | 'h' | 'resizeHandles'>[];
}
