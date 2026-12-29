/**
 * Languages and direction for a `war-dashboard-layout`: a whole or partial
 * catalog, fallbacks, plurals, your own translator, `dir` rules, localized
 * tooltips and announcements. Nothing of it is in the first load.
 */
import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { handlePanelEvents } from './dashboard-language-announce.js';
import {
  applyPatches,
  getFormatOptions,
  type DashboardPatched as Patched,
} from './dashboard-language-patches.js';
import { DEFAULT_MESSAGES } from './dashboard-language-catalog.js';
import { createDirection } from './dashboard-language-dir.js';
import { closeHeaders, syncHeaders } from './dashboard-language-header.js';
import {
  getLayoutDocument,
  applyLayoutDocument,
  getDashboardHandles,
} from './dashboard-language-layout.js';
import {
  closePanels,
  syncPanels,
  type DashboardLanguageView,
} from './dashboard-language-panels.js';
import { DashboardResolver } from './dashboard-language-resolve.js';
import { handleResizeEnd, syncSizeMark } from './dashboard-language-size.js';
import { STYLES } from './dashboard-language-styles.js';
import { createTooltips } from './dashboard-language-tooltip.js';
import { createShadowSheet } from './dashboard-editing-sheet.js';
import type { DashboardItem } from './dashboard-layout-types.js';
import type {
  DashboardCatalog,
  DashboardLanguageOptions,
  DashboardLayoutDocument,
  DashboardMessage,
  DashboardMessageSource,
} from './dashboard-language-types.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export {
  DEFAULT_MESSAGES,
  getMessageCategory,
} from './dashboard-language-catalog.js';
export { formatDashboardMessage } from './dashboard-language-format.js';
export {
  parsePhysicalLayout,
  getDashboardHandles,
} from './dashboard-language-layout.js';
export type * from './dashboard-language-types.js';

export interface DashboardLanguage {
  /** The template of every key, as it would be used now. */
  getMessages(): Record<string, DashboardMessage>;
  getMessageSource(key: string): DashboardMessageSource;
  /** The keys the active locale did not have, as `locale|key`. */
  getMissingMessages(): string[];
  /** Replaces the `messages` option; `war-messages-change` follows. */
  setMessages(messages: DashboardCatalog): void;
  /** Changes options and draws again. */
  setOptions(options: DashboardLanguageOptions): void;
  setLocale(locale: string): void;
  setDir(dir: 'ltr' | 'rtl' | 'auto'): void;
  getResolvedDir(): 'ltr' | 'rtl';
  getPluralCategory(count: number): Intl.LDMLPluralRule;
  /** Handles by logical names, for the dashboard or for one panel. */
  setResizeHandles(names: readonly string[], id?: string): void;
  openTooltip(selector: string): void;
  closeTooltip(): void;
  getLayoutDocument(): DashboardLayoutDocument;
  /** Restores a document and says so once; returns how many panels it placed. */
  setLayoutDocument(input: unknown): number;
  /** Forgets every moved and resized position. */
  applyLayoutReset(): void;
  close(): void;
}

class Language implements DashboardLanguage {
  private readonly inner: Patched;
  private readonly resolver: DashboardResolver;
  private readonly direction;
  private readonly sheet;
  private readonly view: DashboardLanguageView;
  private readonly tooltips;
  private readonly abort = new AbortController();
  private readonly restores: readonly (() => void)[];
  private locale: string | undefined;
  private messages: unknown;

  constructor(
    private readonly host: WarDashboardLayout,
    private readonly options: DashboardLanguageOptions,
  ) {
    this.inner = host as unknown as Patched;
    this.messages = host.messages;
    this.resolver = new DashboardResolver({
      options,
      getLocale: () => this.inner.language,
      getOwnMessages: () => host.messages,
      getFormat: () => getFormatOptions(this.host, this.options),
    });
    this.direction = createDirection(host);
    this.sheet = createShadowSheet(host, STYLES);
    this.view = {
      host,
      options,
      formatText: (key, values) => this.inner.text(key, values),
      getDir: this.direction.getResolved,
    };
    this.tooltips = createTooltips(this.view);
    this.restores = applyPatches(host, options, {
      formatText: (key, values) => this.resolver.formatText(key, values),
      getDir: this.direction.getResolved,
    });
    this.handleEvents();
    this.direction.open();
    if (options.dir) this.direction.apply(options.dir);
    this.applyIsolation();
    host.addController(this);
    host.requestUpdate();
  }

  private handleEvents(): void {
    const { signal } = this.abort;
    handlePanelEvents(this.host, this.view.formatText, signal);
    this.host.addEventListener(
      'war-resize-end',
      (event) =>
        handleResizeEnd(
          this.view,
          getFormatOptions(this.host, this.options),
          event,
        ),
      { signal },
    );
  }

  private applyIsolation(): void {
    if (this.options.bidiIsolation === false) this.inner.bidi = 'off';
  }

  private emitChange(name: string, detail: unknown): void {
    this.host.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  }

  hostConnected(): void {
    this.direction.open();
  }

  hostUpdate(): void {
    this.resolver.openPass();
  }

  hostUpdated(): void {
    this.sheet.sync();
    const locale = this.inner.language;
    if (this.locale !== undefined && locale !== this.locale)
      this.emitChange('war-locale-change', { previous: this.locale, locale });
    this.locale = locale;
    if (this.host.messages !== this.messages) {
      this.messages = this.host.messages;
      this.emitChange('war-messages-change', { messages: this.messages });
    }
    this.direction.sync();
    syncPanels(this.view);
    syncHeaders(this.view);
    syncSizeMark(this.view, getFormatOptions(this.host, this.options));
    this.resolver.closePass();
  }

  getMessages(): Record<string, DashboardMessage> {
    return Object.fromEntries(
      Object.keys(DEFAULT_MESSAGES).map((key) => [
        key,
        this.resolver.getEntry(key).message,
      ]),
    );
  }

  getMessageSource(key: string): DashboardMessageSource {
    return this.options.translate
      ? 'adapter'
      : this.resolver.getEntry(key).source;
  }

  getMissingMessages(): string[] {
    return this.resolver.getMissing();
  }

  setMessages(messages: DashboardCatalog): void {
    for (const key of Object.keys(messages))
      if (!(key in DEFAULT_MESSAGES))
        this.resolver.applyWarning(`Unknown message key "${key}".`);
    // A copy: changing the page's object later changes nothing until it is set.
    this.options.messages = { ...messages };
    this.host.requestUpdate();
    this.emitChange('war-messages-change', { messages: this.options.messages });
  }

  setOptions(options: DashboardLanguageOptions): void {
    const { messages, dir, ...rest } = options;
    Object.assign(this.options, rest);
    if (messages) this.setMessages(messages);
    if (dir) this.setDir(dir);
    this.applyIsolation();
    this.host.requestUpdate();
  }

  setLocale(locale: string): void {
    const [tag] = [locale, locale.split(/[-_]/)[0]!].flatMap((entry) => {
      try {
        return Intl.getCanonicalLocales(entry);
      } catch {
        return [];
      }
    });
    if (!tag) {
      this.resolver.applyWarning(`"${locale}" is not a locale.`);
      return;
    }
    this.host.locale = tag;
    if (this.options.coupleDirection) this.setDir(resolveDirection(tag));
  }

  setDir(dir: 'ltr' | 'rtl' | 'auto'): void {
    this.options.dir = dir;
    this.direction.apply(dir);
  }

  getResolvedDir(): 'ltr' | 'rtl' {
    return this.direction.getResolved();
  }

  getPluralCategory(count: number): Intl.LDMLPluralRule {
    return new Intl.PluralRules(this.inner.language).select(count);
  }

  setResizeHandles(names: readonly string[], id?: string): void {
    const handles = getDashboardHandles(names, this.getResolvedDir());
    if (id === undefined) this.host.resizeHandles = handles;
    else
      this.host.items = this.host.items.map((p: DashboardItem) =>
        p.id === id ? { ...p, resizeHandles: handles } : p,
      );
  }

  openTooltip(selector: string): void {
    const target = this.host.shadowRoot!.querySelector(selector);
    if (target) this.tooltips.open(target);
  }

  closeTooltip(): void {
    this.tooltips.close();
  }

  getLayoutDocument(): DashboardLayoutDocument {
    return getLayoutDocument(
      this.host.getLayout(),
      this.host.getBreakpoint().columns,
    );
  }

  setLayoutDocument(input: unknown): number {
    const count = applyLayoutDocument(this.host, input);
    if (count) this.inner.speak(this.inner.text('dashRestored', { count }));
    return count;
  }

  applyLayoutReset(): void {
    this.inner.edits = {};
    this.host.requestUpdate();
    this.inner.speak(this.inner.text('dashReset'));
  }

  close(): void {
    this.abort.abort();
    this.tooltips.dispose();
    this.host.removeController(this);
    for (const restore of [...this.restores].reverse()) restore();
    closeHeaders(this.view);
    closePanels(this.host);
    this.host.shadowRoot!.querySelector('.war-size')?.remove();
    this.direction.close();
    this.sheet.close();
    this.host.requestUpdate();
  }
}

/** Adds the language rules to a dashboard that is already in the page. */
export function createDashboardLanguage(
  host: WarDashboardLayout,
  options: DashboardLanguageOptions = {},
): DashboardLanguage {
  return new Language(host, { ...options });
}
