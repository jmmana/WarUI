import { resolveDirection } from '../i18n/locale.js';
import { GridConfigError } from './create-grid.js';

export type AnnouncePoliteness = 'polite' | 'assertive';
export type AnnouncerParams = Readonly<Record<string, string | number>>;

/** Built-in message catalogues. Keys are stable, placeholders look like `{column}`. */
export const announcerCatalogs: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = Object.freeze({
  en: {
    'sort.ascending': '{column}, sorted ascending',
    'sort.descending': '{column}, sorted descending',
    'sort.none': '{column}, not sorted',
    'filter.result': '{count} of {total} rows',
    'selection.count': '{count} rows selected',
    'page.loaded': 'Page {page} of {pages} loaded',
    'error.load': 'Failed to load rows',
  },
  de: {
    'sort.ascending': '{column}, aufsteigend sortiert',
    'sort.descending': '{column}, absteigend sortiert',
    'sort.none': '{column}, nicht sortiert',
    'filter.result': '{count} von {total} Zeilen',
    'selection.count': '{count} Zeilen ausgewählt',
    'page.loaded': 'Seite {page} von {pages} geladen',
    'error.load': 'Zeilen konnten nicht geladen werden',
  },
  ja: {
    'sort.ascending': '{column}、昇順で並べ替え',
    'sort.descending': '{column}、降順で並べ替え',
    'sort.none': '{column}、並べ替えなし',
    'filter.result': '{total} 行中 {count} 行',
    'selection.count': '{count} 行を選択',
    'page.loaded': '{pages} ページ中 {page} ページを読み込みました',
    'error.load': '行を読み込めませんでした',
  },
  ar: {
    'sort.ascending': '{column}، مرتب تصاعديًا',
    'sort.descending': '{column}، مرتب تنازليًا',
    'sort.none': '{column}، غير مرتب',
    'filter.result': '{count} من {total} صفًا',
    'selection.count': 'تم تحديد {count} صفًا',
    'page.loaded': 'تم تحميل الصفحة {page} من {pages}',
    'error.load': 'تعذر تحميل الصفوف',
  },
});

/** Payload given to `beforeAnnounce` and listeners. */
export interface AnnouncementEvent {
  readonly key?: string;
  readonly text: string;
  readonly politeness: AnnouncePoliteness;
}

export type BeforeAnnounceResult =
  | boolean
  | string
  | void
  | Partial<Pick<AnnouncementEvent, 'text' | 'politeness'>>;

export interface AnnouncementLogEntry extends AnnouncementEvent {
  readonly status: 'announced' | 'cancelled' | 'disabled';
}

export interface GridAnnouncerOptions {
  /** Element that receives the two live regions. They exist before any announcement. */
  readonly container: HTMLElement;
  /** BCP 47 tag. Defaults to 'en'. */
  readonly locale?: string;
  /** Overrides for catalogue templates by key. Highest priority. */
  readonly messages?: Readonly<Record<string, string>>;
  /** Suppresses every announcement. Defaults to false. */
  readonly announcerDisabled?: boolean;
  /** Return false to cancel, a string to replace the text, or an object to change text or politeness. */
  readonly beforeAnnounce?: (event: AnnouncementEvent) => BeforeAnnounceResult;
  /** Collapses bursts: only the last message per politeness is written. Defaults to 0 (immediate). */
  readonly debounceMs?: number;
}

export interface GridAnnouncer {
  getRegion(politeness: AnnouncePoliteness): HTMLElement;
  /** Formats a catalogue message: overrides, exact tag, language, English, then the key. */
  format(key: string, params?: AnnouncerParams): string;
  announce(text: string, politeness?: AnnouncePoliteness): void;
  announceKey(
    key: string,
    params?: AnnouncerParams,
    politeness?: AnnouncePoliteness,
  ): void;
  getLocale(): string;
  setLocale(locale: string): void;
  setMessages(messages: Readonly<Record<string, string>>): void;
  setDisabled(disabled: boolean): void;
  isDisabled(): boolean;
  getLog(): readonly AnnouncementLogEntry[];
  /** Subscribes to the `announce` event, fired after a message is written. */
  onAnnounce(listener: (event: AnnouncementEvent) => void): () => void;
  dispose(): void;
}

const hiddenCss =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

function canonical(tag: string): string {
  try {
    const found = Intl.getCanonicalLocales(tag.trim())[0];
    if (found) return found;
  } catch {
    // fall through
  }
  throw new GridConfigError('locale', 'expected a valid BCP 47 tag');
}

/** Central polite and assertive live-region announcer with templates and a cancel hook. */
export function createGridAnnouncer(
  options: GridAnnouncerOptions,
): GridAnnouncer {
  const container = options?.container;
  if (!container || typeof container.append !== 'function')
    throw new GridConfigError('container', 'expected an element');
  const debounce = options.debounceMs ?? 0;
  if (!Number.isFinite(debounce) || debounce < 0)
    throw new GridConfigError('debounceMs', 'expected a non-negative number');
  let locale = canonical(options.locale ?? 'en');
  let overrides: Record<string, string> = { ...options.messages };
  let disabled = options.announcerDisabled === true;
  let disposed = false;
  const log: AnnouncementLogEntry[] = [];
  const listeners = new Set<(event: AnnouncementEvent) => void>();
  const timers = new Map<AnnouncePoliteness, ReturnType<typeof setTimeout>>();
  const doc = container.ownerDocument;

  const root = doc.createElement('div');
  root.setAttribute('data-war-announcer', '');
  root.style.cssText = hiddenCss;
  const regions = {} as Record<AnnouncePoliteness, HTMLElement>;
  for (const p of ['polite', 'assertive'] as const) {
    const el = doc.createElement('div');
    el.setAttribute('role', p === 'polite' ? 'status' : 'alert');
    el.setAttribute('aria-live', p);
    el.setAttribute('aria-atomic', 'true');
    el.setAttribute(
      'aria-label',
      p === 'polite' ? 'Polite announcements' : 'Assertive announcements',
    );
    regions[p] = el;
    root.append(el);
  }
  const applyLocale = () => {
    root.lang = locale;
    root.dir = resolveDirection(locale);
  };
  applyLocale();
  container.append(root);

  const write = (event: AnnouncementEvent) => {
    const region = regions[event.politeness];
    // Clear, then insert a new node so identical consecutive messages are announced again.
    region.replaceChildren();
    const node = doc.createElement('span');
    node.textContent = event.text;
    region.append(node);
    for (const l of [...listeners]) {
      try {
        l(event);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const process = (
    text: string,
    politeness: AnnouncePoliteness,
    key?: string,
  ) => {
    if (disposed) return;
    let event: AnnouncementEvent = {
      ...(key !== undefined && { key }),
      text,
      politeness,
    };
    if (disabled) {
      log.push({ ...event, status: 'disabled' });
      return;
    }
    if (options.beforeAnnounce) {
      let result: BeforeAnnounceResult;
      try {
        result = options.beforeAnnounce(event);
      } catch (error) {
        console.error(error);
        result = undefined;
      }
      if (result === false) {
        log.push({ ...event, status: 'cancelled' });
        return;
      }
      if (typeof result === 'string') event = { ...event, text: result };
      else if (typeof result === 'object' && result !== null)
        event = {
          ...event,
          ...(result.text !== undefined && { text: result.text }),
          ...(result.politeness !== undefined && {
            politeness: result.politeness,
          }),
        };
    }
    log.push({ ...event, status: 'announced' });
    if (debounce <= 0) {
      write(event);
      return;
    }
    const previous = timers.get(event.politeness);
    if (previous !== undefined) clearTimeout(previous);
    const final = event;
    timers.set(
      event.politeness,
      setTimeout(() => {
        timers.delete(final.politeness);
        write(final);
      }, debounce),
    );
  };

  const format = (key: string, params: AnnouncerParams = {}): string => {
    const language = locale.split('-')[0] ?? 'en';
    let template: string | undefined = Object.hasOwn(overrides, key)
      ? overrides[key]
      : undefined;
    for (const tag of [locale, language, 'en']) {
      if (template !== undefined) break;
      const catalog = Object.hasOwn(announcerCatalogs, tag)
        ? announcerCatalogs[tag]
        : undefined;
      if (catalog && Object.hasOwn(catalog, key)) template = catalog[key];
    }
    return (template ?? key).replace(/\{([\w-]+)\}/g, (match, name: string) =>
      Object.hasOwn(params, name) ? String(params[name]) : match,
    );
  };

  return {
    getRegion: (p) => regions[p],
    format,
    announce: (text, politeness = 'polite') => process(text, politeness),
    announceKey(key, params, politeness) {
      process(
        format(key, params),
        politeness ?? (key.startsWith('error.') ? 'assertive' : 'polite'),
        key,
      );
    },
    getLocale: () => locale,
    setLocale(next) {
      locale = canonical(next);
      applyLocale();
    },
    setMessages(messages) {
      overrides = { ...overrides, ...messages };
    },
    setDisabled(value) {
      disabled = value;
    },
    isDisabled: () => disabled,
    getLog: () => log.map((entry) => ({ ...entry })),
    onAnnounce(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const t of timers.values()) clearTimeout(t);
      timers.clear();
      listeners.clear();
      root.remove();
    },
  };
}
