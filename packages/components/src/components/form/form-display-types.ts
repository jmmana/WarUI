/** How messages are shown (FORM-A05). */
import type { WarFormMessage } from './form-rule-types.js';

/** When a checked message shows: at once, left, left and changed, or sent. */
export type WarFormErrorDisplayMode =
  'immediate' | 'touched' | 'dirty' | 'submitted';

export type WarFormErrorPlacement = 'below' | 'above' | 'inline-end';

/** Where the message of a field is written: an element, a selector or a finder. */
export type WarFormErrorContainer =
  string | Element | ((path: string) => Element | null | undefined);

export interface WarFormErrorSummaryOptions {
  /** True unless said otherwise. */
  enabled?: boolean;
  /** `top` (default) or `bottom` of the form. */
  position?: 'top' | 'bottom';
  /** Warnings in a list of their own. */
  includeWarnings?: boolean;
  /** The heading; `{count}`, or a plural of the catalog. */
  title?: WarFormMessage;
  /** `always` (default) shows with the first message; `submit` waits for one. */
  showOn?: 'always' | 'submit';
  /** `all` (default) has a line per message, `first` one per field. */
  perField?: 'all' | 'first';
  /** False writes the lines as text. */
  linkItems?: boolean;
  /** A link puts the id of its field in the address, without a new entry. */
  updateHash?: boolean;
}

export interface WarFormAnnouncementOptions {
  /** False keeps the errors quiet; `announce()` still speaks. */
  enabled?: boolean;
  /** How every error message is read; a submit is `assertive` by default. */
  politeness?: 'polite' | 'assertive';
  /** Messages closer than this are one; 150 by default. */
  debounceMs?: number;
  /** What a change says; each new message when unset. */
  strategy?: WarFormAnnouncementStrategy;
  /** What a stopped submit says; `same` as `strategy` by default. */
  onSubmitStrategy?: 'same' | 'full' | 'count';
  /** Your own words; `{count}`, `{label}` and `{message}`, or a plural. */
  templates?: Readonly<
    Partial<Record<'add' | 'resolve' | 'submit', WarFormMessage>>
  >;
}

export type WarFormAnnouncementStrategy =
  'count' | 'count-and-field' | 'full' | 'none';

export interface WarFormTitleOptions {
  enabled?: boolean;
  /** What goes before the title; `{count}` is how many fields are wrong. */
  template?: string;
  /** False keeps the prefix once the form is valid. */
  restoreTitleOnValid?: boolean;
}

/** Answers the text of a key nobody has one for, or nothing. */
export type WarFormMissingMessage = (
  key: string,
  locale: string,
  path: string,
) => string | undefined;
