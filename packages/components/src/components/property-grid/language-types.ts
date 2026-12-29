/** Types of languages, formats and direction. */
import type { Message } from '@warlockcode/warui-core';

/** A text of a descriptor: by locale, or by message key. */
export type WarPropertyText =
  | string
  | Readonly<Record<string, string>>
  | { readonly key: string; readonly id?: string };

export interface WarPropertyLabelRequest {
  readonly path: readonly string[];
  readonly kind: 'label' | 'description' | 'category';
  readonly value: WarPropertyText;
  readonly locale: string;
}

export type WarPropertyKeyAction = 'expand' | 'collapse';

export interface WarPropertyLanguageSettings {
  readonly messages?: Readonly<Record<string, Message>> | undefined;
  readonly pluralRules?:
    ((count: number, locale: string) => string | undefined) | undefined;
  readonly labelResolver?:
    ((request: WarPropertyLabelRequest) => string | undefined) | undefined;
  readonly loadMessages?:
    | ((locale: string) => Promise<Readonly<Record<string, Message>>>)
    | undefined;
  readonly numberFormatter?:
    | ((value: number, locale: string, path: string) => string | undefined)
    | undefined;
  readonly numberParser?:
    ((text: string, locale: string) => number | undefined) | undefined;
  readonly dateParser?:
    ((text: string, locale: string) => Date | undefined) | undefined;
  readonly caretIcon?: ((expanded: boolean) => unknown) | undefined;
  readonly valueRenderer?:
    ((value: unknown, path: string, locale: string) => unknown) | undefined;
  readonly keyboardMap?:
    Readonly<Record<string, WarPropertyKeyAction>> | undefined;
}

/** What a descriptor says about languages, formats and direction. */
export interface WarPropertyFormatFields {
  readonly label?: WarPropertyText;
  readonly category?: WarPropertyText;
  readonly description?: WarPropertyText;
  /** Translation keys; the literal text is the fallback. */
  readonly labelKey?: string;
  readonly descriptionKey?: string;
  readonly categoryKey?: string;
  /** Texts of the values of `options`. */
  readonly enumLabels?: Readonly<Record<string, WarPropertyText>>;
  /** How a number is written; turns the number editor into a localized one. */
  readonly numberFormat?: Intl.NumberFormatOptions & {
    readonly numberingSystem?: string;
  };
  /** How a date is written. */
  readonly dateFormat?: Intl.DateTimeFormatOptions;
  /** The direction of the value and its editor. */
  readonly textDirection?: 'inherit' | 'ltr' | 'rtl' | 'auto';
  readonly inputMode?: string;
  /** The language of the value, when it is not the one of the grid. */
  readonly valueLang?: string;
  /** `false` keeps a custom caret as drawn in right-to-left. */
  readonly mirrorIcon?: boolean;
}

/** What a validator may return instead of a text: a message to translate. */
export interface WarPropertyKeyedMessage {
  readonly key: string;
  readonly params?: Record<string, string | number>;
}
