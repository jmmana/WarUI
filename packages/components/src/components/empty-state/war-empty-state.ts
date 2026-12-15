import { formatDate, formatRelativeTime } from '@warlockcode/warui-core/i18n/formatters';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import {
  emptyStateMessage,
  localizedNumber,
  numericAttribute,
  shortenText,
  type WarEmptyStateMessageKey,
  type WarEmptyStateMessages,
} from './empty-state-messages.js';
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import {
  clamp,
  enumOr,
  toneStyles,
  WAR_TONES,
  WAR_SIZES,
  WAR_APPEARANCES,
  WAR_SHAPES,
  type WarTone,
  type WarSize,
  type WarAppearance,
  type WarShape,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';

import {
  defaultEmptyStateClock,
  limitGuidance,
  observeEmptyStateSize,
  observeEmptyStateVisibility,
  type WarEmptyStateClock,
  type WarEmptyStateContent,
  type WarEmptyStateDataMessage,
  type WarEmptyStateEventName,
  type WarEmptyStatePerf,
  type WarEmptyStateProducer,
  type WarEmptyStateSampling,
} from './reliability.js';
import { resolveScopedTheme } from './theming.js';
import { defineFeatures } from '../../base/features.js';

export type {
  WarEmptyStateClock,
  WarEmptyStateContent,
  WarEmptyStateDataMessage,
  WarEmptyStateEventName,
  WarEmptyStatePerf,
  WarEmptyStateProducer,
  WarEmptyStateSampling,
} from './reliability.js';

export const warEmptyStateTokens = {
  background: '--war-empty-state-background',
  color: '--war-empty-state-color',
  border: '--war-empty-state-border',
  padding: '--war-empty-state-padding',
  gap: '--war-empty-state-gap',
  radius: '--war-empty-state-radius',
  elevation: '--war-empty-state-elevation',
  illustrationColor: '--war-empty-state-illustration-color',
  fontSize: '--war-empty-state-font-size',
  fontWeight: '--war-empty-state-font-weight',
} as const;

type Persist = typeof import('./features/persist.js');

const presets = {
  'first-use': ['welcome', 'firstDescription', 'create', 'create'],
  'no-results': ['noResults', 'resultsDescription', 'clear', 'clear-filters'],
  completed: ['allDone', 'completedDescription', '', ''],
  error: ['error', 'errorDescription', 'retry', 'retry'],
  forbidden: [
    'access',
    'forbiddenDescription',
    'requestAccess',
    'request-access',
  ],
  offline: ['offline', 'offlineDescription', 'retry', 'retry'],
  'coming-soon': [
    'comingSoon',
    'subscribeDescription',
    'subscribe',
    'subscribe',
  ],
} as const;

export type WarEmptyStateType = keyof typeof presets;
export const warEmptyStateReferenceStates = [
  'empty',
  'loading',
  'partial',
  'invalid',
  'error',
  'no-results',
] as const;
type PresetAction = (typeof presets)[WarEmptyStateType][3];
export interface WarEmptyStatePreset {
  title?: string;
  description?: string;
  type?: WarEmptyStateType;
}
export type WarEmptyStateDataState =
  | 'loading'
  | 'error'
  | 'empty'
  | 'no-results'
  | 'filled'
  | 'partial'
  | 'invalid';
export interface WarEmptyStateBinding<TItem = unknown> {
  items?: readonly TItem[];
  state?: WarEmptyStateDataState;
  filtered?: boolean;
  invalid?: boolean;
}
export interface WarEmptyStateLink {
  label: string;
  href: string;
}
export interface WarEmptyStateStep {
  label: string;
  done?: boolean;
}
export interface WarEmptyStateActionDetail<TContext = unknown> {
  action:
    | Exclude<PresetAction, ''>
    | 'custom'
    | 'import'
    | 'sample'
    | 'suggestion'
    | 'support'
    | 'dismiss'
    | 'undo'
    | 'tutorial';
  source: 'user' | 'connection' | 'timer';
  context?: TContext;
  value?: string;
  files?: readonly File[];
}

export interface WarEmptyStateVisibilityDetail {
  state: WarEmptyStateDataState;
}

export type WarEmptyStateInteractionDetail = Pick<
  WarEmptyStateActionDetail,
  'action' | 'source'
>;

export interface WarEmptyStateEventMap {
  'war-error': CustomEvent<{ error: unknown }>;
  'war-announce': CustomEvent<{ message: string }>;
  'war-localechange': CustomEvent<{ locale: string; direction: 'ltr' | 'rtl' }>;

  'war-action': CustomEvent<WarEmptyStateActionDetail>;
  'war-show': CustomEvent<WarEmptyStateVisibilityDetail>;
  'war-hide': CustomEvent<WarEmptyStateVisibilityDetail>;
  'war-interaction': CustomEvent<WarEmptyStateInteractionDetail>;
}

const images = {
  'no-data': 'M3 8h18v12H3z M7 8V4h10v4 M9 13h6',
  'no-results': 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M14 15l6 6',
  offline:
    'M3 8a15 15 0 0 1 18 0 M6 12a10 10 0 0 1 12 0 M9 16a5 5 0 0 1 6 0 M12 20h.01 M3 3l18 18',
} as const;
const icons = {
  ...images,
  check: 'M4 12l5 5L20 6',
  error: 'M12 4L2 21h20z M12 10v4 M12 17h.01',
} as const;
const keymap = Object.freeze({
  Tab: 'Move to the next control (Shift+Tab moves to the previous control)',
  Enter: 'Activate the focused button, link, or disclosure',
  Space: 'Activate the focused button or disclosure',
  Escape: 'Dismiss the tooltip when it is open',
});
const keyboardAlternatives = Object.freeze({
  import:
    'Tab to Import files, then open the file chooser with Enter or Space. Choose files or cancel to return.',
  tooltip:
    'Tab to More information. Activate the button to toggle details, or press Escape to close.',
});

const a11yControl =
  'button, a[href], input, summary, video[controls], [tabindex]';
const normalize = (value: string): string => value.replace(/\s+/g, ' ').trim();

function readableText(node: Node, referenced = false): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';
  if (
    !referenced &&
    (node.hasAttribute('hidden') || node.getAttribute('aria-hidden') === 'true')
  )
    return '';
  const label = node.getAttribute('aria-label');
  if (label?.trim()) return label;
  if (node instanceof HTMLImageElement) return node.alt;
  if (node instanceof HTMLSlotElement) {
    const assigned = node.assignedNodes();
    if (assigned.length)
      return assigned.map((item) => readableText(item, referenced)).join(' ');
  }
  return [...node.childNodes]
    .map((child) => readableText(child, referenced))
    .join(' ');
}

const text = (value: unknown): string =>
  typeof value === 'string' ? value : '';

/**
 * A message and optional actions for an empty or unavailable view.
 * @tag war-empty-state
 * @slot - Content to show when filled.
 * @slot image - Illustration. Use empty alt text for decorative images.
 * @slot empty - Alternate supporting content, with the body slot as a fallback.
 * @slot tooltip - Supplementary tooltip content supplied by the host.
 * @slot title - Alternate heading.
 * @slot body - Alternate supporting content.
 * @slot actions - Buttons or links that override the preset action.
 * @fires {WarEmptyStateEventMap['war-announce']} war-announce - A coalesced message committed to the polite live region.
 * @attribute aria-label - Overrides the accessible name fallback.
 * @attribute aria-labelledby - IDs of elements in the same tree that name the region.
 * @attribute aria-describedby - IDs of additional descriptions in the same tree.
 * @fires {WarEmptyStateEventMap['war-localechange']} war-localechange - The locale and direction changed after rendering.
 * @fires {CustomEvent<WarEmptyStateActionDetail>} war-action - A preset or slotted action, or one retry when the connection returns.
 * @fires {CustomEvent<WarEmptyStateVisibilityDetail>} war-show - The empty view became visible.
 * @fires {CustomEvent<WarEmptyStateVisibilityDetail>} war-hide - The empty view was hidden.
 * @fires {CustomEvent<WarEmptyStateInteractionDetail>} war-interaction - Action name and source, with no context or files.
 * @csspart title - Default heading.
 * @csspart description - Default description.
 * @fires {WarEmptyStateEventMap['war-error']} war-error - An optional content producer failed and can be retried.
 * @csspart base - Message container.
 * @csspart illustration - Illustration container.
 * @csspart action - Action container.
 * @csspart image - Illustration container.
 * @csspart actions - Action container.
 */
export class WarEmptyState extends WarElement {
  /** Loaded when one of their properties is set; `empty-state/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: '' },
      load: () => import('./features/persist.js'),
    },
  });

  static override properties = {
    title: { type: String },
    description: { type: String },
    type: { type: String },
    illustration: { type: String },
    icon: { type: String },
    tone: { type: String, reflect: true },
    appearance: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    query: { type: String },
    details: { type: String },
    helpUrl: { type: String, attribute: 'help-url' },
    date: { type: String },
    online: { attribute: false },
    loading: { type: Boolean },
    variant: { type: String, reflect: true },
    for: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    align: { type: String, reflect: true },
    maxWidth: { type: Number, attribute: 'max-width' },
    sticky: { type: Boolean, reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    responsive: { type: Boolean, reflect: true },
    delay: { type: Number },
    transition: { type: Boolean, reflect: true },
    filled: { type: Boolean },
    showSkeleton: { state: true },
    canCreate: { attribute: false },
    createReason: { type: String, attribute: 'create-reason' },
    createDenied: { type: String, attribute: 'create-denied' },
    importEnabled: { type: Boolean, attribute: 'import-enabled' },
    filterCount: {
      type: Number,
      attribute: 'filter-count',
      converter: numericAttribute,
    },
    suggestions: { attribute: false },
    steps: { attribute: false },
    helpLinks: { attribute: false },
    media: { attribute: false },
    support: { attribute: false },
    dismissible: { type: Boolean },
    persistKey: { type: String, attribute: 'persist-key' },
    retryIn: { type: Number, attribute: 'retry-in' },
    undo: { type: Number },
    actionContext: { attribute: false },
    dismissed: { state: true },
    remaining: { state: true },
    undoActive: { state: true },
    mediaOpen: { state: true },
    items: { attribute: false },
    autoShow: { type: Boolean, attribute: 'auto-show' },
    state: { type: String },
    filtered: { type: Boolean },
    audience: { type: String },
    context: { type: String },
    audiencePresets: { attribute: false },
    printMode: { type: String, attribute: 'print-mode', reflect: true },
    boundData: { state: true },
    shown: { state: true },
    registryVersion: { state: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    fontScale: { type: String, attribute: 'font-scale', reflect: true },
    dir: { type: String, reflect: true },
    lang: { type: String, reflect: true },
    locale: { type: String },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    relativeDate: { type: Boolean, attribute: 'relative-date' },
    bidi: { type: Boolean },
    abbreviate: { type: Number },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    collator: { attribute: false },
    metric: { type: Number },
    currency: { type: String },
    unit: { type: String },
    unitSystem: { type: String, attribute: 'unit-system' },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    connectionOnline: { state: true },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: {
      type: String,
      attribute: 'text-alternative',
      reflect: true,
    },
    tooltip: { type: String },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: (value: string | null) => value !== 'false',
    },
    tooltipOpen: { state: true },
    motion: { type: String, reflect: true },
    touchTargets: {
      attribute: 'touch-targets',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => (value === false ? 'false' : null),
      },
      reflect: true,
    },
    selectedSuggestion: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { type: String },
    animateContent: { type: Boolean, attribute: 'animate-content' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    readyArt: { state: true },
    compact: { state: true },
    resizeMode: { type: String, attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    errorState: { state: true },
    invalid: { type: Boolean },
    emptyBodies: { attribute: false },
    testHooks: { type: Boolean, attribute: 'test-hooks' },
    fixedLocale: { type: String, attribute: 'fixed-locale' },
    clock: { attribute: false },
    tutorialStatus: { state: true },
    lazy: { type: Boolean },
  };

  static override styles = [
    WarElement.styles,
    toneStyles('empty-state'),
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      section {
        text-align: center;
        overflow-wrap: anywhere;
        padding: var(--war-space-md);
      }
      section {
        display: grid;
        gap: var(--war-empty-state-gap, var(--war-space-sm));
        justify-items: center;
      }
      :host([variant='page']) section {
        min-block-size: 65vh;
        min-block-size: 65svh;
        align-content: center;
        padding: var(--war-space-xl);
      }
      :host([variant='inline']) section,
      :host([for='table']) section {
        padding: var(--war-space-sm);
      }
      :host([layout='horizontal']) section {
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
      }
      :host([layout='horizontal']) .image {
        grid-row: span 3;
      }
      :host([size='xs']) section,
      :host([size='sm']) section {
        font-size: var(--war-font-size-sm);
        padding: var(--war-space-xs);
      }
      :host([size='lg']) section,
      :host([size='xl']) section {
        font-size: var(--war-font-size-lg);
        padding: var(--war-space-lg);
      }
      :host([align='start']) section {
        justify-items: start;
        text-align: start;
      }
      :host([align='end']) section {
        justify-items: end;
        text-align: end;
      }
      :host([appearance='outlined']) section {
        border-style: dashed;
      }
      .message {
        max-inline-size: var(--war-empty-state-max-width, 65ch);
        text-wrap: pretty;
      }
      :host([sticky]) {
        position: sticky;
        inset-block-start: var(--war-empty-state-sticky-offset, 0px);
      }
      :host([responsive]) {
        container-type: inline-size;
      }
      @container (max-width: 24rem) {
        :host([responsive][layout='horizontal']) section {
          grid-template-columns: minmax(0, 1fr);
        }
        :host([responsive]) .actions {
          flex-direction: column;
        }
        :host([responsive]) svg {
          max-inline-size: 2rem;
        }
      }
      :host([resize-mode='compact']) .compact {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto;
      }
      :host([resize-mode='compact']) .compact .image {
        grid-row: auto;
      }
      :host([resize-mode='compact']) .compact svg {
        max-inline-size: 1.5rem;
      }
      .loading-announcement {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .skeleton {
        inline-size: min(18ch, 100%);
        block-size: 1em;
        background: var(--war-color-border-subtle);
        border-radius: var(--war-radius-md);
      }
      :host([transition]) section {
        min-block-size: 7rem;
      }
      :host([transition]) .message,
      :host([transition]) .skeleton,
      :host([transition]) .filled {
        animation: appear 160ms ease-out;
      }
      @keyframes appear {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      :host([transition][motion='reduce']) .message,
      :host([transition][motion='reduce']) .skeleton,
      :host([transition][motion='reduce']) .filled {
        animation: none;
      }
      @media (prefers-reduced-motion: reduce) {
        :host([transition]:not([motion='full'])) .message,
        :host([transition]:not([motion='full'])) .skeleton,
        :host([transition]:not([motion='full'])) .filled {
          animation: none;
        }
      }
      section {
        background: var(--war-empty-state-background, var(--war-color-surface));
        color: var(--war-empty-state-color, var(--war-color-on-surface));
        border-color: var(--war-empty-state-border, var(--war-color-border));
        padding: var(
          --war-empty-state-padding,
          var(--war-control-padding-inline, var(--war-space-md))
        );
        border-radius: var(--war-empty-state-radius, 0);
        font-family: var(--war-empty-state-font-family, inherit);
        box-shadow: var(--war-empty-state-elevation, var(--war-elevation-none));
        font-size: var(--war-empty-state-font-size, var(--war-font-size-md));
      }
      :host([appearance]) section {
        background: var(
          --war-empty-state-background,
          var(--war-empty-state-fill)
        );
        color: var(--war-empty-state-color, var(--war-empty-state-text));
        border-color: var(
          --war-empty-state-border,
          var(--war-empty-state-stroke)
        );
      }
      h2 {
        font-weight: var(
          --war-empty-state-font-weight,
          var(--war-font-weight-semibold)
        );
      }
      time {
        font-variant-numeric: tabular-nums;
      }
      .image {
        color: var(
          --war-empty-state-illustration-color,
          var(--war-empty-state-stroke, currentColor)
        );
      }
      :host([density='compact']) section {
        padding: var(--war-empty-state-padding, var(--war-space-xs));
      }
      :host([density='comfortable']) section {
        padding: var(--war-empty-state-padding, var(--war-space-md));
      }
      :host([density='spacious']) section {
        padding: var(--war-empty-state-padding, var(--war-space-xl));
      }
      :host([font-scale='small']) section {
        font-size: var(--war-empty-state-font-size, var(--war-font-size-sm));
      }
      :host([font-scale='large']) section {
        font-size: var(--war-empty-state-font-size, var(--war-font-size-lg));
      }
      :host([theme='high-contrast']) section {
        border: 2px solid var(--war-empty-state-border, var(--war-color-border));
      }
      :host([theme='high-contrast']) :focus-visible {
        outline-width: 3px;
      }
      :host([palette='sequential']) {
        --war-empty-state-palette-art: var(--war-color-primary);
        --war-empty-state-palette-action: var(--war-color-secondary);
      }
      :host([palette='diverging']) {
        --war-empty-state-palette-art: var(--war-color-warning);
        --war-empty-state-palette-action: var(--war-color-info);
      }
      :host([palette='categorical']) {
        --war-empty-state-palette-art: var(--war-color-info);
        --war-empty-state-palette-action: var(--war-color-primary);
      }
      :host([palette]) .image {
        color: var(
          --war-empty-state-illustration-color,
          var(--war-empty-state-palette-art)
        );
      }
      :host([palette]) button {
        border-color: var(--war-empty-state-palette-action);
      }
      :host(:hover) {
        --war-empty-state-hovered: 1;
      }
      :host(:focus-within) {
        --war-empty-state-focused: 1;
      }
      :host([writing-mode='vertical-rl']) section {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) section {
        writing-mode: vertical-lr;
      }
      section {
        line-height: var(
          --war-empty-state-line-height,
          var(--war-line-height-normal)
        );
      }
      :host([layout='horizontal']) [dir='rtl'] .image {
        grid-column: 1;
      }
      @media print {
        :host([print-mode='hide']) {
          display: none;
        }
        :host([print-mode='message']) .actions,
        :host([print-mode='message']) .guidance {
          display: none;
        }
      }
      @media print {
        :host([sticky]) {
          position: static;
        }
      }
      h2,
      p {
        margin-block: 0 var(--war-space-sm);
      }
      bdi {
        unicode-bidi: isolate;
      }
      .image {
        color: var(--war-empty-state-stroke, var(--war-color-on-surface));
      }
      svg {
        inline-size: var(--war-indicator-size-xl, 3rem);
        block-size: auto;
      }
      :host([size='xs']) svg {
        inline-size: var(--war-indicator-size-xs, 1rem);
      }
      :host([size='sm']) svg {
        inline-size: var(--war-indicator-size-sm, 1.5rem);
      }
      :host([size='md']) svg {
        inline-size: var(--war-indicator-size-md, 2rem);
      }
      :host([size='lg']) svg {
        inline-size: var(--war-indicator-size-lg, 2.5rem);
      }
      :host([shape='rounded']) section {
        border-radius: var(--war-radius-md);
      }
      :host([shape='pill']) section,
      :host([shape='circle']) section {
        border-radius: var(--war-radius-full);
      }
      :host([appearance]) section {
        background: var(--war-empty-state-fill);
        color: var(--war-empty-state-text);
        border: 1px solid var(--war-empty-state-stroke);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: var(--war-space-sm);
      }
      ::slotted(img) {
        max-inline-size: 100%;
        block-size: auto;
      }
      :host([layout='horizontal']) {
        container-type: inline-size;
      }
      section,
      section > *,
      .actions > *,
      button,
      input,
      video {
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      @container (max-width: 20rem) {
        :host([layout='horizontal']) section {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      :host(:not([touch-targets='false'])) :is(button, input, a, summary),
      :host(:not([touch-targets='false'])) ::slotted(:is(button, a, input)) {
        min-block-size: 44px;
        min-inline-size: min(44px, 100%);
        max-inline-size: 100%;
        align-content: center;
      }
      a,
      summary {
        display: inline-block;
      }
      :host(:focus-visible),
      :focus-visible,
      ::slotted(:focus-visible) {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-focus-ring-color, currentColor);
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      .sr-only,
      :host([text-alternative='assistive']) #text-alternative {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [role='tooltip'] {
        max-inline-size: 40ch;
        padding: var(--war-space-xs, 0.25rem);
        border: 1px solid currentColor;
        overflow-wrap: anywhere;
      }
      @media (forced-colors: active) {
        :host section,
        button,
        [role='tooltip'] {
          border: 1px solid ButtonText;
        }
        svg {
          color: CanvasText;
        }
        :host(:focus-visible),
        :focus-visible,
        ::slotted(:focus-visible) {
          outline-color: Highlight;
        }
        button:disabled {
          border-color: GrayText;
        }
        button[aria-current='true'] {
          border: 2px solid Highlight;
        }
      }
    `,
  ];

  /** Overrides the preset heading. */
  declare title: string;
  /** Overrides the preset supporting message. */
  declare description: string;
  /** Content preset. Empty or unknown values show custom copy. */
  declare type: WarEmptyStateType | '';
  /** Decorative built-in illustration. */
  declare illustration: keyof typeof images | '';
  /** Decorative compact icon. Takes precedence over the built-in illustration. */
  declare icon: keyof typeof icons | '';
  /** Semantic colour role. */
  declare tone: WarTone | undefined;
  /** Surface treatment. */
  declare appearance: WarAppearance | undefined;
  /** Illustration scale. */
  declare size: WarSize | undefined;
  /** Surface corner treatment. */
  declare shape: WarShape | undefined;
  /** Query displayed as literal text when there are no results. */
  declare query: string;
  /** Expandable error details. */
  declare details: string;
  /** Optional HTTP(S) or relative link for error help. */
  declare helpUrl: string;
  /** ISO date for the coming-soon preset. */
  declare date: string;
  /** Connection override. When undefined, uses the browser connection state. */
  declare online: boolean | undefined;
  /** Replaces the preset with a loading message and suppresses actions. */
  declare loading: boolean;
  declare private connectionOnline: boolean;

  /** Page or inline spacing. */
  declare variant: 'page' | 'inline' | undefined;
  /** Table layout or the ID of a host that supplies binding events. */
  declare for: string | undefined;
  /** Image placement relative to the copy. */
  declare layout: 'vertical' | 'horizontal' | undefined;
  /** Logical alignment of the content. */
  declare align: 'start' | 'center' | 'end' | undefined;
  /** Maximum readable width in characters. */
  declare maxWidth: number | undefined;
  /** Keep the message visible within its scroll container. */
  declare sticky: boolean;
  /** Sticky inset in pixels from block start. */
  declare stickyOffset: number | undefined;
  /** Adjust illustration and actions in narrow containers. */
  declare responsive: boolean;
  /** Milliseconds before the loading skeleton appears. */
  declare delay: number;
  /** Enable state transitions when motion is allowed. */
  declare transition: boolean;
  /** Show populated content from the default slot. */
  declare filled: boolean;
  declare private showSkeleton: boolean;
  private loadingTimer?: () => void;

  /** Set false to hide or disable the create action. */
  declare canCreate: boolean | undefined;
  /** Explanation shown when creation is restricted. */
  declare createReason: string;
  /** Choose whether a disallowed create action is hidden or disabled. */
  declare createDenied: 'hide' | 'disable';
  /** Offer file import and sample data, forwarding the selection to the host. */
  declare importEnabled: boolean;
  /** Number of filters to include in the clear action label. */
  declare filterCount: number;
  /** Host-provided search alternatives. */
  declare suggestions: readonly string[] | undefined;
  /** Host-provided checklist labels and completion. */
  declare steps: readonly WarEmptyStateStep[] | undefined;
  /** Available help destinations. */
  declare helpLinks: readonly WarEmptyStateLink[] | undefined;
  /** On-demand tutorial video resource. */
  declare media: WarEmptyStateLink | undefined;
  /** Label for a support action. The context is forwarded to the host. */
  declare support: string;
  /** Allow dismissal by the user. */
  declare dismissible: boolean;
  /** Optional local-storage identifier for dismissal. */
  declare persistKey: string;
  /** Delay before one automatic retry, in milliseconds. */
  declare retryIn: number;
  /** Time to offer undo, in milliseconds. */
  declare undo: number;
  /** Host data attached to action events. */
  declare actionContext: unknown;
  declare private dismissed: boolean;
  declare private remaining: number;
  declare private undoActive: boolean;
  declare private mediaOpen: boolean;
  private retryTimer?: () => void;
  private undoTimer?: () => void;

  /** Collection whose length controls the state when autoShow is enabled. */
  declare items: readonly unknown[] | undefined;
  declare autoShow: boolean;
  /** Explicit state overrides the collection and host binding. */
  declare state: WarEmptyStateDataState | undefined;
  declare filtered: boolean;
  /** Host-selected audience key. Holds no role or tenant identifiers by default. */
  declare audience: string;
  /** Key of a preset registered with registerPreset. */
  declare context: string;
  /** Host-provided audience overrides. */
  declare audiencePresets:
    Readonly<Record<string, WarEmptyStatePreset>> | undefined;
  /** Choose full output, message without actions, or hide in print. */
  declare printMode: 'full' | 'message' | 'hide' | undefined;
  declare private boundData: WarEmptyStateBinding | undefined;
  declare private shown: boolean;
  declare private registryVersion: number;
  private readonly presetsByContext = new Map<string, WarEmptyStatePreset>();
  private bindingTarget: Element | null = null;
  private visible = false;

  /** Scoped theme. Omit to inherit the surrounding theme. */
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;
  /** Theme in effect: own theme, else the nearest `data-theme` region. */
  get resolvedTheme(): string | undefined {
    return resolveScopedTheme(this);
  }
  /** Layout density, independent of illustration scale. */
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  /** Named illustration colour scale. */
  declare palette: 'sequential' | 'diverging' | 'categorical' | undefined;
  /** Text scale, independent of illustration size. */
  declare fontScale: 'small' | 'normal' | 'large' | undefined;

  /** Automatic and manual announcements use a single polite region. */
  declare announceLevel: 'off' | 'brief' | 'detailed';
  /** Visibility of the generated plain text representation. */
  declare textAlternative: 'hidden' | 'assistive' | 'visible';
  /** Plain-text supplementary details for the built-in tooltip trigger. */
  declare tooltip: string;
  /** Open the tooltip when its trigger receives focus. */
  declare showOnFocus: boolean;
  /** Respect the system motion preference or explicitly override it. */
  declare motion: 'auto' | 'reduce' | 'full';
  /** Keep internal and directly slotted controls at least 44 CSS pixels high. */
  declare touchTargets: boolean;
  /** Native keyboard behavior and the tooltip dismissal key, for help screens. */
  readonly keymap = keymap;
  /** Instructions for pointer-free alternatives to dropping files and hovering. */
  readonly keyboardAlternatives = keyboardAlternatives;

  declare private tooltipOpen: boolean;
  declare private selectedSuggestion: string;
  private tooltipHovered = false;
  private tooltipFocused = false;
  private syncObserver?: MutationObserver;
  private referenceObserver?: MutationObserver;
  private missingNameReported = false;
  private focusBeforeUpdate: Element | null = null;
  private focusedControl: Element | null = null;
  private outsideFocus: HTMLElement | null = null;
  private announcementTimer?: ReturnType<typeof setTimeout>;
  private snapshot?: {
    title: string;
    message: string;
    illustration: string;
    actions: string;
  };
  private summary = '';
  private committedAnnouncement = '';

  /** Latest committed description of what changed. */
  get changeSummary(): string {
    return this.summary || this.message('noChanges');
  }

  /** Read the latest change summary without moving focus. */
  describeChanges(): string {
    return this.changeSummary;
  }

  /** Read the rendered illustration, copy and available controls as text. */
  describe(): string {
    if (!this.snapshot) return '';
    const { title, message, illustration, actions } = this.snapshot;
    return [
      title,
      message,
      illustration &&
        this.message('illustrationSummary', { message: illustration }),
      actions && this.message('actionsSummary', { message: actions }),
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** Queue a polite message. The final message in a burst is spoken. */
  announce(message: string): void {
    if (
      this.announceLevel === 'off' ||
      !this.isConnected ||
      !text(message).trim()
    )
      return;
    clearTimeout(this.announcementTimer);
    this.announcementTimer = setTimeout(() => {
      if (this.announceLevel === 'off' || !this.isConnected) return;
      const region = this.renderRoot.querySelector('#announcement');
      if (region && this.committedAnnouncement !== message) {
        region.textContent = message;
        this.committedAnnouncement = message;
        this.emit('announce', { message });
      }
    }, 120);
  }

  /** Focus the message programmatically without adding another Tab stop. */
  override focus(options?: FocusOptions): void {
    const section = this.renderRoot?.querySelector<HTMLElement>('section');
    if (section) section.focus(options);
    else super.focus(options);
  }

  private readonly syncAccessibility = (): void => {
    const section = this.renderRoot.querySelector('section');
    const alternative = this.renderRoot.querySelector('#text-alternative');
    const root = this.getRootNode() as Document | ShadowRoot;
    this.referenceObserver?.disconnect();
    const referenceText = (attribute: string): string => {
      const ids = (this.getAttribute(attribute) ?? '')
        .split(/\s+/)
        .filter(Boolean);
      return normalize(
        ids
          .map((id) => {
            const element = root.getElementById(id);
            if (!element || element === this) return '';
            this.referenceObserver?.observe(element, {
              attributes: true,
              childList: true,
              characterData: true,
              subtree: true,
            });
            return readableText(element, true);
          })
          .join(' '),
      );
    };
    const title = normalize(
      readableText(
        section?.querySelector('slot[name=title]') ??
          section?.querySelector('.message') ??
          this.ownerDocument.createTextNode(''),
        false,
      ),
    );
    const message = section?.querySelector('.message');
    const copy = normalize(
      [
        ...[...(message?.children ?? [])].filter(
          (node) => node.getAttribute('name') !== 'title',
        ),
        ...[
          ...(section?.querySelectorAll(
            'details > p, .restriction, .guidance li',
          ) ?? []),
        ],
        ...[
          ...(section?.querySelectorAll(
            '.filled, slot[name=tooltip], [role=tooltip]',
          ) ?? []),
        ],
      ]
        .map((node) =>
          readableText(node, node.getAttribute('role') === 'tooltip'),
        )
        .join(' '),
    );
    const art = section?.querySelector('slot[name=image]');
    const actionSlot =
      section?.querySelector<HTMLSlotElement>('slot[name=actions]');
    const controls = [
      ...[...(section?.querySelectorAll(a11yControl) ?? [])].filter(
        (node) =>
          !actionSlot?.assignedElements().length || !actionSlot.contains(node),
      ),
      ...(actionSlot?.assignedElements() ?? []).flatMap((node) =>
        [node, ...node.querySelectorAll(a11yControl)].filter((item) =>
          item.matches(a11yControl),
        ),
      ),
    ].filter(
      (node) =>
        node !== section && !node.closest('[hidden], [aria-hidden=true]'),
    );
    const next = {
      title,
      message: copy,
      illustration: art ? normalize(readableText(art)) : '',
      actions: controls
        .map((node) => {
          const label = node.matches('input[type=file]')
            ? this.message('importFiles')
            : normalize(readableText(node));
          return node.matches(':disabled, [aria-disabled=true]')
            ? this.message('unavailable', { message: label })
            : label;
        })
        .filter(Boolean)
        .join(', '),
    };
    const previous = this.snapshot;
    this.snapshot = next;
    if (previous) {
      const changes = [
        previous.title !== next.title
          ? next.title
            ? this.message('changed', { message: next.title })
            : this.message('messageRemoved')
          : '',
        previous.message !== next.message ? this.message('bodyChanged') : '',
        previous.illustration !== next.illustration
          ? this.message('illustrationChanged')
          : '',
        previous.actions !== next.actions ? this.message('actionsChanged') : '',
      ].filter(Boolean);
      if (changes.length) {
        this.summary = changes.join(' ');
        this.announce(
          this.announceLevel === 'detailed' ? this.summary : changes[0]!,
        );
      }
    }
    if (!section || !alternative) return;
    const name =
      referenceText('aria-labelledby') ||
      this.getAttribute('aria-label')?.trim() ||
      title;
    if (!name && !this.filled && !this.missingNameReported) {
      this.missingNameReported = true;
      if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
        console.warn(
          'war-empty-state requires a title, aria-label or aria-labelledby.',
        );
    }
    section.setAttribute('aria-label', name || this.message('emptyView'));
    const description = [this.describe(), referenceText('aria-describedby')]
      .filter(Boolean)
      .join(' ');
    if (alternative.textContent !== description)
      alternative.textContent = description;
  };

  private readonly captureFocus = (event: FocusEvent): void => {
    const target = event.composedPath()[0];
    this.focusedControl = target instanceof Element ? target : null;
    if (
      event.relatedTarget instanceof HTMLElement &&
      !this.contains(event.relatedTarget)
    )
      this.outsideFocus = event.relatedTarget;
  };

  private readonly releaseFocus = (event: FocusEvent): void => {
    if (
      event.relatedTarget &&
      event.relatedTarget !== this &&
      !this.contains(event.relatedTarget as Node)
    )
      this.focusedControl = null;
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.key !== 'Escape' ||
      !this.tooltipOpen
    )
      return;
    event.preventDefault();
    this.tooltipOpen = false;
  };

  private restoreFocus(old: Element | null): void {
    if (
      !old ||
      (this.canRender &&
        old.isConnected &&
        !old.closest(':disabled, [aria-disabled=true], [hidden]'))
    )
      return;
    const active = (this.getRootNode() as Document | ShadowRoot).activeElement;
    if (
      active &&
      active !== this &&
      active !== old &&
      active !== this.ownerDocument.body
    )
      return;
    this.focusedControl = null;
    if (this.canRender) {
      const video = this.renderRoot.querySelector<HTMLElement>('video');
      if (this.mediaOpen && old.matches('[data-tutorial]') && video)
        video.focus();
      else this.focus();
    } else if (this.outsideFocus?.isConnected) this.outsideFocus.focus();
    else if (!this.hidden) super.focus();
  }
  /** Locale override for both message selection and formatting. */
  declare locale: string | undefined;
  /** Built-in copy overrides, with typed placeholders and plural/select rules. */
  declare messages: WarEmptyStateMessages | undefined;
  /** Formatting options for numeric labels. */
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  /** Formatting options for absolute dates. */
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare relativeDate: boolean;
  /** Isolate directional user content, enabled by default. */
  declare bidi: boolean;
  /** Middle abbreviation limit for query and suggestion labels. */
  declare abbreviate: number | undefined;
  declare numberingSystem: string | undefined;
  /** Enable sorting of copied suggestions using the locale and these options. */
  declare collator: Intl.CollatorOptions | undefined;
  /** Optional numeric metric displayed below the primary message. */
  declare metric: number | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  /** Hint for a metric unit; conversions and source values are owned by the host. */
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare pseudoLocale: boolean;
  declare writingMode:
    'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | undefined;
  declare lineHeight: number | undefined;
  private renderedLocale?: string;
  /** Opt-in budget for the JavaScript update phase, in milliseconds. */
  declare renderBudget: number | undefined;
  private latestPerf?: WarEmptyStatePerf;
  private updateStarted?: number;
  /** Maximum rendered entries per guidance list when a limit is set. */
  declare maxPoints: number | undefined;
  /** Select the first entries or sample positions across the whole list. */
  declare sampling: WarEmptyStateSampling | undefined;
  /** Animate changed feed text when motion is allowed. */
  declare animateContent: boolean;
  /** Defer decorative built-in artwork until the instance intersects the viewport. */
  declare lazyParts: boolean;
  declare private readyArt: boolean;
  /** Observe host width and use the compact layout below minSize. */
  declare resizeMode: 'compact' | undefined;
  declare minSize: number | undefined;
  declare private compact: boolean;
  private stopVisibility?: () => void;
  private stopResize?: () => void;
  private pendingContent: WarEmptyStateContent = {};
  private paused = false;
  private feedAnimations = new Map<Element, Animation>();
  private producer?: WarEmptyStateProducer;
  private recovery?: AbortController;
  private producerFailed = false;
  /** Whether the last content producer failed. */
  declare errorState: boolean;
  /** Show the invalid data message without scanning application records. */
  declare invalid: boolean;
  /** Override the message copy for empty, loading, partial or invalid data. */
  declare emptyBodies:
    Partial<Record<WarEmptyStateDataMessage, WarEmptyStateContent>> | undefined;
  /** Include internal stable test selectors and record recent event names. */
  declare testHooks: boolean;
  private recordedEvents: WarEmptyStateEventName[] = [];
  /** Use a fixed locale and UTC for coming-soon dates. */
  declare fixedLocale: string | undefined;
  /** Optional scheduling source for skeleton, undo and retry timers. */
  declare clock: WarEmptyStateClock | undefined;
  /** Defer the tutorial chunk until its button is activated. */
  declare lazy: boolean;
  declare private tutorialStatus: 'closed' | 'loading' | 'open' | 'failed';
  private tutorialGeneration = 0;
  private renderTutorial?: typeof import('./tutorial.js').renderTutorial;

  /** Return strictly local measurements and event names when enabled. */
  diagnostics() {
    if (!this.testHooks && this.renderBudget === undefined) return undefined;
    return { perf: this.perf, state: this.getState(), events: this.eventLog };
  }

  private readonly openTutorial = async (): Promise<void> => {
    const request = ++this.tutorialGeneration;
    this.tutorialStatus = 'loading';
    this.action('tutorial', 'user');
    try {
      const { renderTutorial } = await import('./tutorial.js');
      if (request !== this.tutorialGeneration || !this.isConnected) return;
      this.renderTutorial = renderTutorial;
      this.mediaOpen = true;
      this.tutorialStatus = 'open';
    } catch {
      if (request === this.tutorialGeneration && this.isConnected) {
        this.tutorialStatus = 'failed';
      }
    }
  };

  /** Optional connected element to focus after removal while focus was inside. */
  restoreFocusTo?: HTMLElement;
  private hadFocus = false;

  /** Latest measured update. Reporting is opt-in through renderBudget. */
  get perf(): WarEmptyStatePerf | undefined {
    return this.renderBudget === undefined || !this.latestPerf
      ? undefined
      : { ...this.latestPerf };
  }

  get eventLog(): readonly WarEmptyStateEventName[] {
    return this.testHooks ? this.recordedEvents.slice() : [];
  }

  /** Resolved view flags for host tests, without caller-supplied content or data. */
  getState() {
    if (!this.testHooks) return undefined;
    return {
      visible: this.canRender,
      state: this.dataState ?? (this.canRender ? 'empty' : 'hidden'),
      type: this.type,
      loading: this.dataState === 'loading',
      skeleton: this.showSkeleton,
      dismissed: this.dismissed,
      undoActive: this.undoActive,
      remaining: this.remaining,
      mediaOpen: this.mediaOpen,
      compact: this.compact,
      artReady: this.readyArt,
      paused: this.paused,
      error: this.errorState,
    };
  }

  /** Apply only supplied fields. Lit coalesces synchronous writes into one update. */
  updateContent(content: WarEmptyStateContent): void {
    if (this.paused) {
      Object.assign(this.pendingContent, content);
      return;
    }
    if (content.title !== undefined) this.title = content.title;
    if (content.description !== undefined)
      this.description = content.description;
  }

  /** Pause feed updates. The newest value per field is applied on resume. */
  pause(paused = true): void {
    this.paused = paused;
    if (paused) {
      this.clearFeedAnimations();
    } else {
      const pending = this.pendingContent;
      this.pendingContent = {};
      this.updateContent(pending);
    }
  }

  private clearFeedAnimations(): void {
    for (const animation of this.feedAnimations.values()) animation.cancel();
    this.feedAnimations.clear();
  }

  /** Apply an optional host producer atomically and retain existing copy if it fails. */
  async loadContent(producer: WarEmptyStateProducer): Promise<boolean> {
    this.recovery?.abort();
    const recovery = new AbortController();
    this.recovery = recovery;
    this.producer = producer;
    try {
      const content = await producer(recovery.signal);
      if (recovery.signal.aborted) return false;
      if (
        !content ||
        typeof content !== 'object' ||
        (content.title !== undefined && typeof content.title !== 'string') ||
        (content.description !== undefined &&
          typeof content.description !== 'string')
      ) {
        throw new TypeError('Invalid empty-state content');
      }
      this.updateContent(content);
      this.errorState = false;
      this.producerFailed = false;
      return true;
    } catch (error) {
      if (!recovery.signal.aborted) {
        this.errorState = true;
        this.producerFailed = true;
        this.recordEvent('error');
        this.emit('error', { error });
      }
      return false;
    } finally {
      if (this.recovery === recovery) this.recovery = undefined;
    }
  }

  /** Retry the most recent failed producer. */
  retry(): Promise<boolean> {
    return this.producer && this.producerFailed
      ? this.loadContent(this.producer)
      : Promise.resolve(false);
  }

  /** Detach this instance and release pending work. It can be reattached. */
  destroy(): void {
    this.remove();
    this.recovery?.abort();
    this.pendingContent = {};
  }

  private recordEvent(event: WarEmptyStateEventName): void {
    if (!this.testHooks) return;
    if (this.recordedEvents.length === 32) this.recordedEvents.shift();
    this.recordedEvents.push(event);
  }

  private readonly onFocusIn = (): void => {
    this.hadFocus = true;
  };
  private readonly onFocusOut = (event: FocusEvent): void => {
    if (
      !(event.relatedTarget instanceof Node) ||
      !this.contains(event.relatedTarget)
    ) {
      this.hadFocus = false;
    }
  };

  private connectVisibility(): void {
    this.stopVisibility?.();
    this.stopVisibility = undefined;
    this.readyArt = true;
    if (!this.lazyParts || !this.isConnected) return;
    this.stopVisibility = observeEmptyStateVisibility(this, (entry) => {
      if (!entry.isIntersecting) return;
      this.readyArt = true;
      this.stopVisibility?.();
      this.stopVisibility = undefined;
    });
    this.readyArt = !this.stopVisibility;
  }

  private connectResize(): void {
    this.stopResize?.();
    this.stopResize = undefined;
    this.compact = false;
    if (this.resizeMode !== 'compact' || !this.isConnected) return;
    const threshold = clamp(this.minSize ?? 320, 1, 2000, 320);
    this.stopResize = observeEmptyStateSize(this, (entry) => {
      if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
        this.compact = entry.contentRect.width < threshold;
      }
    });
  }

  constructor() {
    super();
    this.title = '';
    this.description = '';
    this.type = '';
    this.illustration = '';
    this.icon = '';
    this.query = '';
    this.details = '';
    this.helpUrl = '';
    this.date = '';
    this.loading = false;
    this.connectionOnline = true;
    this.sticky = false;
    this.responsive = false;
    this.delay = 0;
    this.transition = false;
    this.filled = false;
    this.showSkeleton = false;
    this.createReason = '';
    this.createDenied = 'hide';
    this.importEnabled = false;
    this.filterCount = 0;
    this.support = '';
    this.dismissible = false;
    this.persistKey = '';
    this.retryIn = 0;
    this.undo = 0;
    this.dismissed = false;
    this.remaining = 0;
    this.undoActive = false;
    this.mediaOpen = false;
    this.autoShow = false;
    this.filtered = false;
    this.audience = '';
    this.context = '';
    this.shown = true;
    this.registryVersion = 0;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.tooltip = '';
    this.showOnFocus = true;
    this.tooltipOpen = false;
    this.motion = 'auto';
    this.touchTargets = true;
    this.selectedSuggestion = '';
    this.bidi = true;
    this.relativeDate = false;
    this.pseudoLocale = false;
    this.animateContent = false;
    this.lazyParts = false;
    this.readyArt = true;
    this.compact = false;
    this.errorState = false;
    this.invalid = false;
    this.testHooks = false;
    this.tutorialStatus = 'closed';
    this.lazy = true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.readConnection();
    if (this.dataState === 'loading') this.updateSkeleton();
    if (this.hasUpdated) {
      this.startActionTimers();
      this.bindTarget();
      this.connectVisibility();
      this.connectResize();
    }
    this.addEventListener('focusin', this.onFocusIn);
    this.addEventListener('focusout', this.onFocusOut);
    this.addEventListener('click', this.onSlotClick);
    this.addEventListener('focusin', this.captureFocus);
    this.addEventListener('focusout', this.releaseFocus);
    this.addEventListener('keydown', this.handleKey);
    this.syncObserver = new MutationObserver(() => {
      this.syncAccessibility();
      this.restoreFocus(this.focusedControl);
    });
    this.syncObserver.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'aria-label',
        'aria-labelledby',
        'aria-describedby',
        'aria-hidden',
        'aria-disabled',
        'alt',
        'disabled',
        'hidden',
        'slot',
      ],
    });
    this.referenceObserver = new MutationObserver(this.syncAccessibility);
    if (this.hasUpdated) this.syncAccessibility();
    view?.addEventListener('online', this.readConnection);
    view?.addEventListener('offline', this.readConnection);
    this.disposables.add(() => {
      this.stopVisibility?.();
      this.stopResize?.();
      this.stopVisibility = undefined;
      this.stopResize = undefined;
      this.clearFeedAnimations();
      this.tutorialGeneration++;
      if (this.tutorialStatus === 'loading') this.tutorialStatus = 'closed';
      this.recovery?.abort();
      this.removeEventListener('focusin', this.onFocusIn);
      this.removeEventListener('focusout', this.onFocusOut);
      const focusTarget = this.restoreFocusTo;
      if (this.hadFocus && focusTarget) {
        queueMicrotask(() => {
          if (
            !this.isConnected &&
            focusTarget.isConnected &&
            !this.ownerDocument.activeElement?.matches(':not(body, html)')
          ) {
            focusTarget.focus();
          }
        });
      }
      this.hadFocus = false;
      this.bindingTarget?.removeEventListener(
        'war-empty-state-data',
        this.onBinding,
      );
      this.bindingTarget = null;
      this.loadingTimer?.();
      this.retryTimer?.();
      this.undoTimer?.();
      this.removeEventListener('click', this.onSlotClick);
      this.removeEventListener('focusin', this.captureFocus);
      this.removeEventListener('focusout', this.releaseFocus);
      this.removeEventListener('keydown', this.handleKey);
      this.syncObserver?.disconnect();
      this.referenceObserver?.disconnect();
      clearTimeout(this.announcementTimer);
      view?.removeEventListener('online', this.readConnection);
      view?.removeEventListener('offline', this.readConnection);
    });
  }

  private readonly readConnection = (): void => {
    this.connectionOnline =
      this.ownerDocument.defaultView?.navigator.onLine ?? true;
  };

  private get resolvedOnline(): boolean {
    return typeof this.online === 'boolean'
      ? this.online
      : this.connectionOnline;
  }

  private updateSkeleton(): void {
    this.loadingTimer?.();
    const delay = clamp(this.delay, 0, 5000);
    this.showSkeleton = this.dataState === 'loading' && delay === 0;
    if (this.dataState === 'loading' && delay > 0 && this.isConnected) {
      this.loadingTimer = (this.clock ?? defaultEmptyStateClock).schedule(
        () => {
          this.showSkeleton = true;
        },
        delay,
      );
    }
  }

  /** Request that the host clear search and filter selections. */
  clearFilters(): void {
    this.action('clear-filters', 'user');
  }

  /** Restore a dismissed state and clear its stored dismissal. */
  resetDismissal(): void {
    this.dismissed = false;
    this.saveDismissal(false);
  }

  private saveDismissal(dismissed: boolean): void {
    this.feature<Persist>('persist')?.save(this, dismissed);
  }

  /** Reads a stored dismissal once the persist feature has loaded. */
  private persistedFor: string | undefined;
  private syncDismissal(): void {
    const persist = this.feature<Persist>('persist');
    if (!persist || this.persistedFor === this.persistKey) return;
    this.persistedFor = this.persistKey;
    this.dismissed = persist.read(this);
  }

  private startActionTimers(): void {
    this.retryTimer?.();
    this.undoTimer?.();
    const retry = clamp(this.retryIn, 0, 3_600_000);
    const undo = clamp(this.undo, 0, 3_600_000);
    this.remaining =
      this.type === 'error' && !this.loading ? Math.ceil(retry / 1000) : 0;
    this.undoActive = undo > 0 && !this.loading;
    if (!this.isConnected) return;
    const clock = this.clock ?? defaultEmptyStateClock;
    if (this.remaining) {
      const deadline = clock.now() + retry;
      const tick = () => {
        const timeLeft = deadline - clock.now();
        this.remaining = Math.max(0, Math.ceil(timeLeft / 1000));
        if (timeLeft > 0) {
          this.retryTimer = clock.schedule(tick, Math.min(timeLeft, 1000));
        } else if (!this.hidden && !this.dismissed) {
          this.action('retry', 'timer');
        }
      };
      this.retryTimer = clock.schedule(tick, Math.min(retry, 1000));
    }
    if (this.undoActive)
      this.undoTimer = clock.schedule(() => {
        this.undoActive = false;
      }, undo);
  }

  private readonly onDrop = (event: DragEvent): void => {
    event.preventDefault();
    this.importFiles(event.dataTransfer?.files);
  };

  private importFiles(files: FileList | null | undefined): void {
    if (!files?.length) return;
    this.announce(
      this.message(files.length === 1 ? 'fileSelected' : 'filesSelected', {
        count: files.length,
      }),
    );
    this.action('import', 'user', { files: Array.from(files) });
  }

  /** Register or replace a preset scoped to this component. */
  registerPreset(key: string, preset: WarEmptyStatePreset): void {
    if (text(key).trim() && preset && typeof preset === 'object') {
      this.presetsByContext.set(key, { ...preset });
      this.registryVersion++;
    }
  }

  /** Allow the view to appear when its data state permits. */
  show(): void {
    this.shown = true;
  }

  /** Hide the view until show() is called. */
  hide(): void {
    this.shown = false;
  }

  private readonly onBinding = (event: Event): void => {
    if (!(event instanceof CustomEvent) || event.target !== this.bindingTarget)
      return;
    const detail: unknown = event.detail;
    if (typeof detail === 'object' && detail !== null) this.boundData = detail;
  };

  private bindTarget(): void {
    this.bindingTarget?.removeEventListener(
      'war-empty-state-data',
      this.onBinding,
    );
    this.boundData = undefined;
    const root = this.getRootNode();
    const id = text(this.for).trim();
    this.bindingTarget =
      id && id !== 'table'
        ? root === this.ownerDocument
          ? this.ownerDocument.getElementById(id)
          : root instanceof ShadowRoot
            ? root.getElementById(id)
            : null
        : null;
    this.bindingTarget?.addEventListener(
      'war-empty-state-data',
      this.onBinding,
    );
  }

  private get dataState(): WarEmptyStateDataState | undefined {
    const states = [
      'loading',
      'error',
      'empty',
      'no-results',
      'filled',
      'partial',
      'invalid',
    ] as const;
    if (this.loading === true) return 'loading';
    const explicit =
      enumOr(this.state, states, undefined) ??
      enumOr(this.boundData?.state, states, undefined);
    if (explicit) return explicit;
    if (this.invalid || this.boundData?.invalid === true) return 'invalid';
    const items = this.items ?? this.boundData?.items;
    if (
      (this.autoShow || this.bindingTarget) &&
      items != null &&
      !Array.isArray(items)
    )
      return 'invalid';
    if (
      this.filled ||
      ((this.autoShow || this.bindingTarget) &&
        Array.isArray(items) &&
        items.length)
    )
      return 'filled';
    if (this.filtered || this.boundData?.filtered === true) return 'no-results';
    return (this.autoShow || this.bindingTarget) && Array.isArray(items)
      ? 'empty'
      : undefined;
  }

  private get canRender(): boolean {
    return (
      !this.hidden &&
      this.shown &&
      !(this.dismissed && this.dismissible) &&
      !(this.dataState === 'filled' && this.filled !== true)
    );
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    const resolved = this.resolvedTheme;
    if (resolved) this.dataset.resolvedTheme = resolved;
    else delete this.dataset.resolvedTheme;
    if (this.updateStarted !== undefined) {
      const duration = performance.now() - this.updateStarted;
      const budget = clamp(this.renderBudget ?? 8, 1, 1000, 8);
      this.latestPerf = { duration, budget, overBudget: duration > budget };
    }
    if (!this.animateContent || this.paused || this.motion === 'reduce') {
      this.clearFeedAnimations();
    } else if (
      this.isConnected &&
      this.ownerDocument.visibilityState !== 'hidden' &&
      (this.motion === 'full' ||
        !this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches)
    ) {
      for (const field of ['title', 'description']) {
        if (
          !this.hasUpdated ||
          !changed.has(field) ||
          changed.get(field) === undefined
        )
          continue;
        const element = this.renderRoot.querySelector(`[part="${field}"]`);
        if (!element?.animate) continue;
        this.feedAnimations.get(element)?.cancel();
        const animation = element.animate(
          [{ opacity: 0.65 }, { opacity: 1 }],
          120,
        );
        this.feedAnimations.set(element, animation);
        void animation.finished.then(
          () => {
            if (this.feedAnimations.get(element) === animation)
              this.feedAnimations.delete(element);
          },
          () => {},
        );
      }
    }
    if (!this.hasAttribute('tabindex')) this.tabIndex = -1;
    this.syncAccessibility();
    this.restoreFocus(this.focusBeforeUpdate);
    this.focusBeforeUpdate = null;
    const locale = this.activeLocale;
    if (this.renderedLocale && this.renderedLocale !== locale)
      this.emit('localechange', { locale, direction: this.messageDirection });
    this.renderedLocale = locale;
    const visible = this.canRender;
    this.dataset.state = this.dataState ?? (visible ? 'empty' : 'hidden');
    if (visible === this.visible) return;
    this.visible = visible;
    this.recordEvent(visible ? 'show' : 'hide');
    this.emit(visible ? 'show' : 'hide', { state: this.dataState ?? 'empty' });
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    this.focusBeforeUpdate =
      this.shadowRoot?.activeElement ?? this.focusedControl;
    if (changed.has('tooltip')) this.tooltipOpen = false;
    if (changed.has('announceLevel') && this.announceLevel === 'off') {
      clearTimeout(this.announcementTimer);
      this.renderRoot.querySelector('#announcement')?.replaceChildren();
      this.committedAnnouncement = '';
    }
    this.updateStarted =
      this.renderBudget === undefined ? undefined : performance.now();
    if (!this.testHooks) this.recordedEvents.length = 0;
    if (changed.has('lazyParts')) this.connectVisibility();
    if (changed.has('resizeMode') || changed.has('minSize'))
      this.connectResize();
    this.syncDismissal();
    if (
      changed.has('clock') ||
      changed.has('retryIn') ||
      changed.has('undo') ||
      changed.has('type') ||
      changed.has('loading')
    )
      this.startActionTimers();
    if (
      (changed.has('media') || changed.has('lazy')) &&
      !this.lazy &&
      this.safeUrl(this.media?.href)
    ) {
      void import('./tutorial.js').catch(() => {});
    }
    if (changed.has('media')) {
      this.tutorialGeneration++;
      this.mediaOpen = false;
      this.tutorialStatus = 'closed';
    }
    this.writingMode = enumOr(
      this.writingMode,
      ['horizontal-tb', 'vertical-rl', 'vertical-lr'] as const,
      undefined,
    );
    this.theme = enumOr(
      this.theme,
      ['light', 'dark', 'auto', 'high-contrast'] as const,
      undefined,
    );
    this.density = enumOr(
      this.density,
      ['compact', 'comfortable', 'spacious'] as const,
      undefined,
    );
    this.palette = enumOr(
      this.palette,
      ['sequential', 'diverging', 'categorical'] as const,
      undefined,
    );
    this.fontScale = enumOr(
      this.fontScale,
      ['small', 'normal', 'large'] as const,
      undefined,
    );
    this.variant = enumOr(this.variant, ['page', 'inline'] as const, undefined);
    if (changed.has('for')) {
      const target = text(this.for).trim();
      this.for = target && !/\s/.test(target) ? target : undefined;
      this.bindTarget();
    }
    this.printMode = enumOr(
      this.printMode,
      ['full', 'message', 'hide'] as const,
      undefined,
    );
    this.layout = enumOr(
      this.layout,
      ['horizontal', 'vertical'] as const,
      undefined,
    );
    this.align = enumOr(
      this.align,
      ['start', 'center', 'end'] as const,
      undefined,
    );
    if (changed.has('stickyOffset')) {
      if (this.stickyOffset === undefined)
        this.style.removeProperty('--war-empty-state-sticky-offset');
      else
        this.style.setProperty(
          '--war-empty-state-sticky-offset',
          `${clamp(this.stickyOffset, 0, 1000)}px`,
        );
    }
    if (
      changed.has('loading') ||
      changed.has('delay') ||
      changed.has('clock') ||
      changed.has('state') ||
      changed.has('boundData')
    )
      this.updateSkeleton();
    this.tone = enumOr(this.tone, WAR_TONES, undefined);
    this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    this.size = enumOr(this.size, WAR_SIZES, undefined);
    this.shape = enumOr(this.shape, WAR_SHAPES, undefined);
    if (
      this.hasUpdated &&
      this.isConnected &&
      this.type === 'offline' &&
      !this.hidden &&
      !this.loading &&
      this.ownerDocument.visibilityState !== 'hidden' &&
      this.resolvedOnline &&
      (changed.has('online') || changed.has('connectionOnline'))
    ) {
      const wasOnline = changed.has('online')
        ? changed.get('online')
        : this.online;
      const browserWasOnline = changed.has('connectionOnline')
        ? changed.get('connectionOnline')
        : this.connectionOnline;
      if ((wasOnline ?? browserWasOnline) === false)
        this.action('retry', 'connection');
    }
  }

  private action(
    action: WarEmptyStateActionDetail['action'],
    source: WarEmptyStateActionDetail['source'],
    extra: Pick<WarEmptyStateActionDetail, 'value' | 'files'> = {},
  ): void {
    if (action === 'retry' && source === 'user') {
      this.retryTimer?.();
      this.remaining = 0;
    }
    const detail: WarEmptyStateActionDetail = {
      action,
      source,
      ...(this.actionContext === undefined
        ? {}
        : { context: this.actionContext }),
      ...extra,
    };
    this.recordEvent('action');
    this.emit('action', detail);
    this.emit('interaction', { action, source });
  }

  private readonly onSlotClick = (event: MouseEvent): void => {
    if (
      this.loading ||
      !event
        .composedPath()
        .some(
          (node) =>
            node instanceof Element &&
            node.parentElement === this &&
            node.getAttribute('slot') === 'actions',
        )
    )
      return;
    const control = event
      .composedPath()
      .find(
        (node): node is Element =>
          node instanceof Element &&
          node.matches('button, a[href], war-button'),
      );
    if (
      control &&
      !event.defaultPrevented &&
      !control.hasAttribute('disabled') &&
      control.getAttribute('aria-disabled') !== 'true'
    )
      this.action('custom', 'user');
  };

  private safeUrl(input: unknown): string {
    const value = text(input).trim();
    if (!value) return '';
    try {
      const url = new URL(value, this.ownerDocument.baseURI);
      return url.protocol === 'http:' || url.protocol === 'https:'
        ? url.href
        : '';
    } catch {
      return '';
    }
  }

  /** Replace the instance catalog and update the displayed copy. */
  setMessages(messages: WarEmptyStateMessages): void {
    this.messages = messages;
  }

  private get activeLocale(): string {
    return resolveLocale(
      text(this.fixedLocale) || text(this.locale),
      this.lang ||
        this.parentElement?.closest('[lang]')?.getAttribute('lang') ||
        this.ownerDocument.documentElement.lang,
    );
  }

  private get messageDirection(): 'ltr' | 'rtl' {
    const inherited =
      this.parentElement?.closest('[dir]')?.getAttribute('dir') ||
      this.ownerDocument.documentElement.dir;
    return resolveDirection(
      this.activeLocale,
      this.pseudoLocale ? 'rtl' : this.dir,
      inherited,
    );
  }

  private get numberOptions(): Intl.NumberFormatOptions {
    return {
      ...this.numberFormat,
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    };
  }

  private message(
    key: WarEmptyStateMessageKey,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    return emptyStateMessage(
      key,
      this.activeLocale,
      this.messages,
      values,
      this.numberOptions,
      this.pseudoLocale,
    );
  }

  private get formattedMetric(): string {
    if (typeof this.metric !== 'number' || !Number.isFinite(this.metric))
      return '';
    const currency = text(this.currency);
    const unit = text(this.unit);
    return localizedNumber(this.metric, this.activeLocale, {
      ...this.numberOptions,
      ...(currency
        ? { style: 'currency', currency }
        : unit
          ? { style: 'unit', unit }
          : {}),
    });
  }

  private isolate(value: string) {
    const preview =
      this.abbreviate === undefined
        ? value
        : shortenText(
            value,
            this.activeLocale,
            clamp(this.abbreviate, 4, 1000, 1000),
          );
    return this.bidi === false
      ? preview
      : html`<bdi title=${preview === value ? nothing : value}
          >${preview}</bdi
        >`;
  }

  private get formattedDate(): string {
    const value = text(this.date);
    if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(value)) return '';
    const date = new Date(value);
    if (!Number.isFinite(date.valueOf())) return '';
    const dateOnly = value.length === 10;
    const locale = this.activeLocale;
    if (this.relativeDate) {
      return formatRelativeTime(
        Math.round(
          (date.valueOf() - (this.clock ?? defaultEmptyStateClock).now()) /
            86_400_000,
        ),
        'day',
        locale,
        { numeric: 'auto' },
      );
    }
    const defaults = dateOnly
      ? ({ dateStyle: 'long', timeZone: 'UTC' } as const)
      : ({
          dateStyle: 'long',
          timeStyle: 'short',
          ...(this.fixedLocale ? { timeZone: 'UTC' } : {}),
        } as const);
    try {
      return formatDate(date, locale, {
        ...(this.dateFormat ?? defaults),
        ...(dateOnly
          ? { timeZone: 'UTC' }
          : this.timeZone
            ? { timeZone: this.timeZone }
            : {}),
        ...(this.calendar ? { calendar: this.calendar } : {}),
        ...(this.numberingSystem
          ? { numberingSystem: this.numberingSystem }
          : {}),
      });
    } catch {
      return formatDate(date, locale, defaults);
    }
  }

  private renderGuidance() {
    const max =
      this.maxPoints === undefined
        ? Number.MAX_SAFE_INTEGER
        : Math.floor(clamp(this.maxPoints, 1, 1000, 100));
    const sample = (entries: readonly unknown[] | undefined) =>
      limitGuidance(entries, max, this.sampling ?? 'window');
    const suggestionSample = sample(this.suggestions);
    const stepSample = sample(this.steps);
    const linkSample = sample(this.helpLinks);
    const omitted =
      suggestionSample.omitted + stepSample.omitted + linkSample.omitted;
    const suggestions = Array.isArray(this.suggestions)
      ? suggestionSample.entries.filter(
          (item): item is string => typeof item === 'string' && !!item.trim(),
        )
      : [];
    if (this.collator && suggestions.length > 1) {
      try {
        suggestions.sort(
          new Intl.Collator(this.activeLocale, this.collator).compare,
        );
      } catch {
        /* Keep host order for invalid options. */
      }
    }
    const steps = Array.isArray(this.steps)
      ? (stepSample.entries as readonly WarEmptyStateStep[]).filter((step) =>
          text(step?.label).trim(),
        )
      : [];
    const links = Array.isArray(this.helpLinks)
      ? (linkSample.entries as readonly WarEmptyStateLink[]).flatMap((link) => {
          const href = this.safeUrl(link?.href);
          return text(link?.label).trim() && href
            ? [{ label: link.label, href }]
            : [];
        })
      : [];
    const video = this.safeUrl(this.media?.href);
    const support = text(this.support);
    return html`
      ${omitted ? html`<p>${omitted} guidance entries omitted (${this.sampling === 'uniform' ? 'sampled positions' : 'first entries shown'}).</p>` : nothing}
      ${
        this.importEnabled === true
          ? html`<div
              class="actions"
              @dragover=${(event: DragEvent) => event.preventDefault()}
              @drop=${this.onDrop}
            >
              <label
                >${this.message('importFiles')}
                <input
                  type="file"
                  aria-describedby="import-instructions"
                  multiple
                  @change=${(event: Event) => this.importFiles((event.currentTarget as HTMLInputElement).files)}
              /></label>
              <span id="import-instructions" hidden
                >${this.keyboardAlternatives.import}</span
              >
              <button
                type="button"
                @click=${() => this.action('sample', 'user')}
              >
                ${this.message('sample')}
              </button>
            </div>`
          : nothing
      }
      ${
        suggestions.length
          ? html`<ul aria-label=${this.message('suggestions')}>
              ${suggestions.map(
                (item, index) =>
                  html` <li
                    role="listitem"
                    aria-posinset=${index + 1}
                    aria-setsize=${suggestions.length}
                  >
                    <button
                      type="button"
                      aria-current=${this.selectedSuggestion === item ? 'true' : nothing}
                      @click=${() => {
                        this.selectedSuggestion = item;
                        this.action('suggestion', 'user', { value: item });
                      }}
                    >
                      ${this.isolate(item)}${this.selectedSuggestion === item ? html` <span aria-hidden="true">(${this.message('selected')})</span>` : nothing}
                    </button>
                  </li>`,
              )}
            </ul>`
          : nothing
      }
      ${
        steps.length
          ? html`<ul aria-label=${this.message('checklist')}>
              ${steps.map((step, index) => html`<li role="listitem" aria-posinset=${index + 1} aria-setsize=${steps.length}>${this.message(step.done === true ? 'complete' : 'todo')}: ${step.label}</li>`)}
            </ul>`
          : nothing
      }
      ${
        links.length
          ? html`<ul aria-label=${this.message('help')}>
              ${links.map((link) => {
                const external =
                  new URL(link.href).origin !==
                  this.ownerDocument.location?.origin;
                return html`<li>
                  <a
                    href=${link.href}
                    rel=${external ? 'noopener noreferrer' : nothing}
                    >${link.label}${external ? ` (${this.message('external')})` : ''}</a
                  >
                </li>`;
              })}
            </ul>`
          : nothing
      }
      ${
        video
          ? this.mediaOpen && this.renderTutorial
            ? this.renderTutorial(
                video,
                text(this.media?.label) || this.message('tutorial'),
              )
            : html`
                <button
                  type="button"
                  data-tutorial
                  @click=${this.openTutorial}
                  ?disabled=${this.tutorialStatus === 'loading'}
                >
                  ${text(this.media?.label) || this.message('openTutorial')}
                </button>
                <span role="status"
                  >${
                    this.tutorialStatus === 'loading'
                      ? 'Loading tutorial…'
                      : this.tutorialStatus === 'failed'
                        ? 'Tutorial unavailable. Try again.'
                        : ''
                  }</span
                >
              `
          : nothing
      }
      ${support ? html`<button type="button" @click=${() => this.action('support', 'user')}>${support}</button>` : nothing}
      ${
        this.dismissible === true
          ? html`<button
              type="button"
              @click=${() => {
                this.dismissed = true;
                this.saveDismissal(true);
                this.action('dismiss', 'user');
              }}
            >
              ${this.message('dismiss')}
            </button>`
          : nothing
      }
      ${this.remaining ? html`<p>${this.message('retryCountdown', { count: this.remaining })}</p>` : nothing}
      ${
        this.undoActive
          ? html`<button
              type="button"
              @click=${() => {
                this.undoActive = false;
                this.undoTimer?.();
                this.action('undo', 'user');
              }}
            >
              ${this.message('undo')}
            </button>`
          : nothing
      }
    `;
  }

  protected override render() {
    const announcement = html`<span
      id="announcement"
      class="sr-only"
      aria-live="polite"
      aria-atomic="true"
    ></span>`;
    return html`${announcement}${this.canRender ? this.renderView() : nothing}`;
  }

  private renderView() {
    const state = this.dataState;
    const loading = state === 'loading';
    const dataMessage =
      state === 'partial' ||
      state === 'invalid' ||
      state === 'loading' ||
      state === 'empty'
        ? state
        : undefined;
    const customMessage = dataMessage
      ? this.emptyBodies?.[dataMessage]
      : undefined;
    const testId = (part: string) =>
      this.testHooks ? `war-empty-state-${part}` : nothing;
    const scoped = this.presetsByContext.get(this.context);
    const audience =
      this.audiencePresets && Object.hasOwn(this.audiencePresets, this.audience)
        ? this.audiencePresets[this.audience]
        : undefined;
    const type =
      state === 'error' || state === 'no-results'
        ? state
        : (audience?.type ?? scoped?.type ?? this.type);
    const preset =
      typeof type === 'string' && Object.hasOwn(presets, type)
        ? presets[type as WarEmptyStateType]
        : undefined;
    const [heading, message, label, action] = preset ?? [
      state === 'empty' ? 'noItems' : '',
      '',
      '',
      '',
    ];
    const restricted = action === 'create' && this.canCreate === false;
    const actionLabel =
      action === 'clear-filters' && this.filterCount > 0
        ? this.message('clearCount', {
            count: Math.floor(clamp(this.filterCount, 0, 10000)),
          })
        : label
          ? this.message(label)
          : '';
    const title =
      text(customMessage?.title) ||
      (state === 'partial'
        ? 'Some data is unavailable'
        : state === 'invalid'
          ? 'Data could not be read'
          : '') ||
      text(this.title) ||
      text(audience?.title) ||
      text(scoped?.title) ||
      (heading ? this.message(heading) : '');
    const description =
      text(customMessage?.description) ||
      (state === 'partial'
        ? 'Review what is available or try again.'
        : state === 'invalid'
          ? 'Check the source and try again.'
          : '') ||
      text(this.description) ||
      text(audience?.description) ||
      text(scoped?.description) ||
      (message ? this.message(message) : '');
    const query = type === 'no-results' ? text(this.query) : '';
    const metric = this.formattedMetric;
    const help = type === 'error' ? this.safeUrl(this.helpUrl) : '';
    const details = type === 'error' ? text(this.details) : '';
    const date = type === 'coming-soon' ? this.formattedDate : '';
    const icon = enumOr(
      this.icon,
      ['check', 'error', 'no-data', 'no-results', 'offline'],
      undefined,
    );
    const image = enumOr(
      this.illustration,
      ['no-data', 'no-results', 'offline'],
      undefined,
    );
    const art = icon ? icons[icon] : image ? images[image] : undefined;

    const styles = styleMap({
      '--war-empty-state-line-height':
        this.lineHeight === undefined
          ? undefined
          : String(clamp(this.lineHeight, 1.2, 3, 1.5)),
      '--war-empty-state-max-width':
        this.maxWidth === undefined
          ? undefined
          : `${clamp(this.maxWidth, 12, 100, 65)}ch`,
    });
    const loadingTitle = text(customMessage?.title) || this.message('loading');
    const loadingDescription = text(customMessage?.description);
    return html`<section
      lang=${this.activeLocale}
      dir=${this.messageDirection}
      part="base"
      class=${this.compact ? 'compact' : nothing}
      data-testid=${testId('base')}
      role="region"
      tabindex="-1"
      aria-describedby="text-alternative"
      aria-busy=${String(loading)}
      style=${styles}
    >
      <span
        id="text-alternative"
        ?hidden=${this.textAlternative !== 'visible' && this.textAlternative !== 'assistive'}
      ></span>
      ${
        this.errorState && !loading
          ? html`<div>
              <p role="alert">Content could not be updated.</p>
              <button type="button" @click=${() => void this.retry()}>
                Retry content update
              </button>
            </div>`
          : nothing
      }
      ${
        loading
          ? html`<p
                class="message"
                role="status"
                aria-live="off"
                data-testid=${testId('status')}
              >
                ${loadingTitle} ${loadingDescription}
              </p>
              ${this.showSkeleton ? html`<div class="skeleton" aria-hidden="true"></div>` : nothing}`
          : this.filled === true && state !== 'invalid' && state !== 'partial'
            ? html`<div class="filled"><slot></slot></div>`
            : html` <div class="image" part="image illustration">
                  <slot name="image"
                    >${
                      art && this.readyArt
                        ? html` <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.5"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d=${art}></path>
                          </svg>`
                        : nothing
                    }</slot
                  >
                </div>
                <div
                  class="message"
                  role="status"
                  aria-live="off"
                  data-testid=${testId('status')}
                >
                  <slot name="title"
                    >${title ? html`<h2 part="title">${title}</h2>` : nothing}</slot
                  >
                  <slot name="empty"
                    ><slot name="body"
                      >${description ? html`<p part="description">${description}</p>` : nothing}</slot
                    ></slot
                  >
                  ${metric ? html`<p part="metric" data-unit-system=${this.unitSystem ?? nothing}>${this.isolate(metric)}</p>` : nothing}
                  ${query ? html`<p>${this.isolate(query)}</p>` : nothing}
                  ${date ? html`<p><time datetime=${this.date}>${date}</time></p>` : nothing}
                </div>
                ${
                  details
                    ? html`<details>
                        <summary>${this.message('details')}</summary>
                        <p>${details}</p>
                      </details>`
                    : nothing
                }
                <div
                  part="actions action"
                  class="actions"
                  data-testid=${testId('actions')}
                >
                  <slot name="actions">
                    ${
                      action && (!restricted || this.createDenied === 'disable')
                        ? html`
                            <button
                              type="button"
                              ?disabled=${restricted}
                              @click=${() => this.action(action, 'user')}
                            >
                              ${actionLabel}
                            </button>
                          `
                        : nothing
                    }
                    ${help ? html`<a href=${help}>${this.message('getHelp')}</a>` : nothing}
                  </slot>
                </div>
                ${restricted && text(this.createReason) ? html`<p class="restriction">${this.createReason}</p>` : nothing}
                <slot name="tooltip"></slot>
                ${
                  text(this.tooltip).trim()
                    ? html` <div
                        @pointerenter=${(event: PointerEvent) => {
                          if (event.pointerType === 'touch') return;
                          this.tooltipHovered = true;
                          this.tooltipOpen = true;
                        }}
                        @pointerleave=${() => {
                          this.tooltipHovered = false;
                          if (!this.tooltipFocused) this.tooltipOpen = false;
                        }}
                      >
                        <button
                          type="button"
                          aria-describedby="empty-state-tooltip"
                          @focus=${() => {
                            this.tooltipFocused = true;
                            if (this.showOnFocus) this.tooltipOpen = true;
                          }}
                          @blur=${() => {
                            this.tooltipFocused = false;
                            if (!this.tooltipHovered) this.tooltipOpen = false;
                          }}
                          @click=${(event: MouseEvent) => {
                            this.tooltipOpen =
                              event.detail > 0 && !this.tooltipHovered
                                ? true
                                : !this.tooltipOpen;
                          }}
                        >
                          ${this.message('information')}
                        </button>
                        <div
                          role="tooltip"
                          id="empty-state-tooltip"
                          ?hidden=${!this.tooltipOpen}
                        >
                          ${this.tooltip}
                        </div>
                      </div>`
                    : nothing
                }
                <div class="guidance">${this.renderGuidance()}</div>`
      }
    </section>`;
  }
}

// The first module to load owns the default tag. Other versions can opt into a prefix.
if (!globalThis.customElements?.get('war-empty-state'))
  defineWarElement('empty-state', WarEmptyState);
declare global {
  interface HTMLElementTagNameMap {
    'war-empty-state': WarEmptyState;
  }
  interface HTMLElementEventMap {
    'war-error': CustomEvent<{ error: unknown }>;
    'war-action': CustomEvent<WarEmptyStateActionDetail>;
    'war-announce': CustomEvent<{ message: string }>;
    'war-localechange': CustomEvent<{
      locale: string;
      direction: 'ltr' | 'rtl';
    }>;
    'war-show': CustomEvent<WarEmptyStateVisibilityDetail>;
    'war-hide': CustomEvent<WarEmptyStateVisibilityDetail>;
    'war-interaction': CustomEvent<WarEmptyStateInteractionDetail>;
  }
}
