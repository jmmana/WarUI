/** The types of the help texts: formats, sanitizing and links. */

/** The parts of Markdown that can be turned on. */
export type WarPropertyMarkdownFeature =
  | 'emphasis'
  | 'code'
  | 'lists'
  | 'links'
  | 'headings'
  | 'codeBlocks'
  | 'tables';

export interface WarPropertyHelpLinks {
  /** `_blank` unset. */
  readonly target?: '_blank' | '_self';
  /** Unset, a link to a new tab has `noopener noreferrer`. */
  readonly rel?: string;
  /** Hosts that may be linked, with their subdomains; unset allows all. */
  readonly allowedDomains?: readonly string[];
  /** Marks links that open in a new tab, for the eye and the ear. */
  readonly externalIndicator?: boolean;
}

/** What a link to the documentation is built from. */
export interface WarPropertyDocTarget {
  readonly id: string;
  readonly category: string;
}

export interface WarPropertyHelp {
  /** For descriptions without their own `descriptionFormat`. */
  readonly format?: 'plain' | 'markdown';
  /** Unset, `emphasis`, `code` and `links`; the others stay as written. */
  readonly markdownFeatures?: readonly WarPropertyMarkdownFeature[];
  /** Reads the descriptions that are not Markdown as sanitized HTML. */
  readonly allowHtml?: boolean;
  /** Runs before the built-in cleaning, which cannot be turned off. */
  readonly sanitizer?: (html: string) => string;
  /** Your Trusted Types policy; one is made when this is unset. */
  readonly sanitizerPolicy?: { createHTML(source: string): unknown };
  /** The elements HTML may keep. */
  readonly allowedTags?: readonly string[];
  /** The attributes HTML may keep. */
  readonly allowedAttributes?: readonly string[];
  readonly links?: WarPropertyHelpLinks;
  /** The documentation of a property without its own `docUrl`. */
  readonly docUrlBuilder?: (target: WarPropertyDocTarget) => string | undefined;
  /** The visible text of that link; `Learn more` unset. */
  readonly learnMoreLabel?: string;
}
