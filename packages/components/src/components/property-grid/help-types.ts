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
  /**
   * For every link. Unset, web pages of another origin open in `_blank` and
   * the rest in `_self`.
   */
  readonly target?: '_blank' | '_self';
  /** Unset, a link to a new tab has `noopener noreferrer`. */
  readonly rel?: string;
  /**
   * Hosts of other origins that may be linked, with their subdomains; unset
   * allows all. `mailto:`, `tel:` and your own origin are always linked.
   */
  readonly allowedDomains?: readonly string[];
  /** `false` leaves links that open a new tab unmarked. */
  readonly externalIndicator?: boolean;
}

/** The info button of a row and its tooltip. */
export interface WarPropertyInfoTooltip {
  /** Off unset. */
  readonly enabled?: boolean;
  /**
   * Unset, the `tooltip` of the property, else the first sentence of its
   * description.
   */
  readonly source?: 'tooltip' | 'firstSentence' | 'description';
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
  /**
   * Replaces the default lists of elements and attributes: what it returns
   * keeps all of them, unless `allowedTags` or `allowedAttributes` say less.
   * The floor stays: no scripts, frames, forms, SVG or MathML, no event,
   * `style`, `id` or `class` attributes, no address that runs.
   */
  readonly sanitizer?: (html: string) => string;
  /**
   * Your Trusted Types policy. Unset, one named `war-property-grid-help` is
   * made; when the CSP forbids it, HTML help is shown as plain text.
   */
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
