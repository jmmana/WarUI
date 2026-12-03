import { formatNumber, pluralRules } from './formatters.js';
import { resolveLocale } from './locale.js';

type Variants = Readonly<Record<string, Message> & { other: Message }>;
export type Message =
  | string
  | {
      type: 'plural' | 'select';
      argument: string;
      variants: Variants;
    };
export type MessageCatalog = Readonly<Record<string, Message>>;
export type MessageValues = Readonly<Record<string, string | number>>;

export const english = {
  close: 'Close',
  copy: 'Copy',
  copied: 'Copied',
  collapseDetails: 'Details',
  collapseStateOpen: 'expanded',
  collapseStateClosed: 'collapsed',
  collapseExpanded: '{name} expanded',
  collapseCollapsed: '{name} collapsed',
  collapsePosition: '{position} of {size}',
  collapseCloseHint: 'Press Escape to close',
  collapseKeyHelp: 'Enter or Space toggles the panel. Escape closes it.',
  collapseContent: 'Content: {text}',
  collapseEmpty: 'No content',
  collapseNoChanges: 'No changes since the last summary',
  collapseRenamed: 'renamed to {name}',
  collapseNowState: 'now {state}',
  collapseDisabled: 'now disabled',
  collapseEnabled: 'now enabled',
  collapseLoadingStarted: 'loading started',
  collapseLoadingFinished: 'loading finished',
  collapseMoreWords: '{n} more words',
  collapseFewerWords: '{n} fewer words',
  collapseAltClick: 'Press Enter or Space on the trigger',
  collapseAltHover: 'Press Enter or Space on the trigger instead of hovering',
  collapseAltOutside: 'Press Escape to close',
  collapseAltTooltip: 'Move focus to the trigger to see the details',
  collapseLocaleChanged: 'Language changed to {language}',
  copyFailed: 'Copy failed',
  backToTop: 'Back to top',
  moreActions: 'More actions',
  clearSelection: 'Clear selection',
  selectionCleared: 'Selection cleared',
  selectionMin: 'Select at least {n}',
  selectionMax: 'You can select up to {n}',
  selectionRequired: 'Select an option',
  readOnly: 'Read only',
  actionFailed: '{label} failed',
  actionBusy: '{label} in progress',
  confirmQuestion: 'Are you sure?',
  confirmYes: 'Confirm',
  confirmNo: 'Cancel',
  undoAction: 'Undo',
  undoDone: '{label} done',
  opensNewTab: 'opens in a new tab',
  backToBottom: 'Back to bottom',
  copyDenied: 'Permission to use the clipboard was denied',
  copyUnsupported: 'Copying is not supported here',
  copyEmpty: 'Nothing to copy',
  copyManual: 'Select the text and copy it',
  loading: 'Loading',
  remove: 'Remove',
  more: '+{n} more',
  empty: 'No results',
  externalLink: 'external link',
  statusActive: 'active',
  statusSuccess: 'success',
  statusPending: 'pending',
  statusWarning: 'warning',
  statusFailed: 'failed',
  statusError: 'error',
  statusInfo: 'info',
  statusInactive: 'inactive',
  items: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# item', other: '# items' },
  },
  selected: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# item selected', other: '# items selected' },
  },
  passwordField: 'Password',
  passwordShow: 'Show password',
  passwordHide: 'Hide password',
  passwordClear: 'Clear password',
  passwordCapsLock: 'Caps Lock is on',
} satisfies MessageCatalog;

function own<T>(
  values: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(values, key) ? values[key] : undefined;
}

function render(
  message: Message,
  values: MessageValues,
  locale: string,
  plural?: number,
): string {
  if (typeof message === 'string') {
    return message.replace(
      /\{([\w-]+)\}|#/g,
      (match, key: string | undefined) => {
        if (key) return String(own(values, key) ?? match);
        return plural === undefined ? match : formatNumber(plural, locale);
      },
    );
  }
  const argument = own(values, message.argument);
  if (message.type === 'select') {
    return render(
      own(message.variants, String(argument)) ?? message.variants.other,
      values,
      locale,
      plural,
    );
  }
  const count = typeof argument === 'number' ? argument : 0;
  const selected =
    own(message.variants, `=${count}`) ??
    own(message.variants, pluralRules(locale, {}).select(count)) ??
    message.variants.other;
  return render(selected, values, locale, count);
}

/** Formats one message template (string, plural or select) for a locale. */
export function formatMessage(
  message: Message,
  locale: string,
  values: MessageValues = {},
): string {
  return render(message, values, resolveLocale(locale));
}

const pluralCategories = new Set([
  'zero',
  'one',
  'two',
  'few',
  'many',
  'other',
]);

/** Returns the problems of a message template; an empty list means it is valid. */
export function validateMessage(message: unknown): string[] {
  if (typeof message === 'string') {
    const open = message.split('{').length - 1;
    const close = message.split('}').length - 1;
    return open === close ? [] : ['Unbalanced braces'];
  }
  if (typeof message !== 'object' || message === null)
    return ['A message must be a string or a plural/select object'];
  const { type, argument, variants } = message as Record<string, unknown>;
  if (type !== 'plural' && type !== 'select') return ['Unknown message type'];
  const issues: string[] = [];
  if (typeof argument !== 'string' || !argument)
    issues.push('Missing argument name');
  if (typeof variants !== 'object' || variants === null)
    return [...issues, 'Missing variants'];
  if (!Object.hasOwn(variants, 'other')) issues.push('Missing "other" variant');
  for (const [name, variant] of Object.entries(variants)) {
    if (
      type === 'plural' &&
      !pluralCategories.has(name) &&
      !/^=\d+$/.test(name)
    )
      issues.push(`Unknown plural category "${name}"`);
    issues.push(...validateMessage(variant));
  }
  return issues;
}

export type LocaleLoader = () => Promise<MessageCatalog>;

function language(locale: string): string {
  return new Intl.Locale(locale).language;
}

/** Loads language catalogs on demand and formats ICU-style message choices. */
export class Messages {
  private readonly loaded = new Map<string, MessageCatalog>([['en', english]]);
  private readonly pending = new Map<string, Promise<MessageCatalog>>();
  private readonly overrides = new Map<string, MessageCatalog>();

  constructor(
    private readonly loaders: Readonly<Record<string, LocaleLoader>> = {
      es: async () => (await import('./es.js')).spanish,
    },
    private readonly development = false,
  ) {}

  async load(locale: string): Promise<void> {
    const key = language(resolveLocale(locale));
    if (this.loaded.has(key)) return;
    const loader = own(this.loaders, key);
    if (!loader) return;
    let task = this.pending.get(key);
    if (!task) {
      task = Promise.resolve().then(loader);
      this.pending.set(key, task);
    }
    try {
      this.loaded.set(key, await task);
    } finally {
      if (this.pending.get(key) === task) this.pending.delete(key);
    }
  }

  /**
   * Replaces or adds messages for a language, on top of the built-in catalog.
   * Invalid templates are skipped and reported by key.
   */
  register(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const code = language(resolveLocale(locale));
    const accepted: Record<string, Message> = {
      ...this.overrides.get(code),
    };
    const rejected: Record<string, string[]> = {};
    for (const [key, message] of Object.entries(catalog)) {
      const issues = validateMessage(message);
      if (issues.length) rejected[key] = issues;
      else accepted[key] = message as Message;
    }
    this.overrides.set(code, accepted);
    return rejected;
  }

  /** Whether a language has its own text for a key, without the English fallback. */
  has(key: string, locale: string): boolean {
    const code = language(resolveLocale(locale));
    const overrides = this.overrides.get(code);
    const catalog = this.loaded.get(code);
    return (
      (overrides !== undefined && own(overrides, key) !== undefined) ||
      (catalog !== undefined && own(catalog, key) !== undefined)
    );
  }

  format(key: string, locale: string, values: MessageValues = {}): string {
    const normalized = resolveLocale(locale);
    const code = language(normalized);
    const catalog = this.loaded.get(code);
    const overrides = this.overrides.get(code);
    const message =
      (overrides && own(overrides, key)) ?? (catalog && own(catalog, key));
    if (message !== undefined) return render(message, values, normalized);
    if (this.development)
      console.warn(`Missing WarUI message "${key}" for ${normalized}`);
    const fallback = own(english, key);
    return fallback === undefined ? key : render(fallback, values, 'en');
  }
}
