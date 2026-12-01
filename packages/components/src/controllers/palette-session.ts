export const ROOT_PAGE = 'root';

export type PaletteCloseReason = 'api' | 'hotkey' | 'escape' | 'back';
export type PaletteQuerySource = 'open' | 'input' | 'reset';
export type PalettePageSource = 'open' | 'back' | 'reset';
export type HotkeyWhenOpen = 'toggle' | 'refocus' | 'reset' | 'ignore';
export type HotkeyOutcome = 'opened' | HotkeyWhenOpen;

export interface PalettePage {
  title: string;
  /** Parent page id. Omit (or use "root") for a page directly under the root. */
  parent?: string;
  /** Optional async loader. The session reports `loading` until it settles. */
  load?: (params: Readonly<Record<string, unknown>>) => Promise<unknown>;
}

export interface PaletteOpenOptions {
  /** Prefilled query. Replaces the current query when the palette is already open. */
  query?: string;
  /** Page id to open on. Unknown ids fall back to the root page with a warning. */
  page?: string;
  pageParams?: Record<string, unknown>;
  /** Overrides `selectQueryOnOpen` for this call. */
  selectQuery?: boolean;
}

export interface PaletteQueryChange {
  query: string;
  source: PaletteQuerySource;
}

export interface PalettePageChange {
  page: string;
  path: readonly string[];
  source: PalettePageSource;
}

export interface PaletteSessionOptions {
  /** Title of the root page. Defaults to "Commands". */
  title?: string;
  /** Accessible label of the dialog. Defaults to "Command palette". */
  label?: string;
  pages?: Readonly<Record<string, PalettePage>>;
  /** Defaults to 256. */
  maxQueryLength?: number;
  selectQueryOnOpen?: boolean;
  /** When false, Backspace on an empty query closes a nested page instead of going up. */
  allowBackToRoot?: boolean;
  /** Defaults to 'toggle'. */
  hotkeyWhenOpen?: HotkeyWhenOpen;
  /** Used to announce the result count through a live region. */
  resultCount?: (query: string, page: string) => number;
  warn?: (message: string) => void;
  onQueryChange?: (change: PaletteQueryChange) => void;
  onPageChange?: (change: PalettePageChange) => void;
  onOpenChange?: (open: boolean) => void;
  onClose?: (reason: PaletteCloseReason) => void;
  onAnnounce?: (message: string) => void;
  onFocusInput?: (select: boolean) => void;
  onLoadingChange?: (loading: boolean) => void;
}

/**
 * Framework-free state for a command palette: query, page history and the
 * behaviour of open(), back navigation and the hotkey while the palette is open.
 * State is fully resolved before the open notification so the first rendered
 * frame already shows the prefilled query and page.
 */
export class PaletteSession {
  private opened = false;
  private text = '';
  private stack: string[] = [ROOT_PAGE];
  private params: Readonly<Record<string, unknown>> = {};
  private range = { start: 0, end: 0 };
  private busy = false;
  private loadToken = 0;

  constructor(private readonly options: PaletteSessionOptions = {}) {}

  get isOpen(): boolean {
    return this.opened;
  }

  get query(): string {
    return this.text;
  }

  get page(): string {
    return this.stack.at(-1) ?? ROOT_PAGE;
  }

  get path(): readonly string[] {
    return this.stack;
  }

  get pageParams(): Readonly<Record<string, unknown>> {
    return this.params;
  }

  get breadcrumb(): string[] {
    return this.stack.map((id) => this.titleOf(id));
  }

  get loading(): boolean {
    return this.busy;
  }

  /** Dialog accessible name; includes the page title on nested pages. */
  get accessibleName(): string {
    const label = this.options.label ?? 'Command palette';
    return this.page === ROOT_PAGE
      ? label
      : `${label}: ${this.titleOf(this.page)}`;
  }

  /** Caret or selection range of the query input. */
  get selection(): { start: number; end: number } {
    return { ...this.range };
  }

  open(options: PaletteOpenOptions = {}): void {
    const wasOpen = this.opened;
    const previousQuery = wasOpen ? this.text : '';
    const previousPage = wasOpen ? this.page : ROOT_PAGE;

    if (!wasOpen) {
      this.stack = [ROOT_PAGE];
      this.params = {};
    }
    if (options.page !== undefined) {
      this.stack = this.resolveStack(options.page);
      this.params = options.pageParams ?? {};
    }
    if (options.query !== undefined) this.text = this.truncate(options.query);
    else if (!wasOpen) this.text = '';

    const select = options.selectQuery ?? this.options.selectQueryOnOpen ?? false;
    if (!wasOpen || options.query !== undefined) this.placeSelection(select);
    this.opened = true;

    if (this.text !== previousQuery)
      this.options.onQueryChange?.({ query: this.text, source: 'open' });
    const pageChanged = this.page !== previousPage;
    if (pageChanged) {
      this.options.onPageChange?.({
        page: this.page,
        path: this.stack,
        source: 'open',
      });
      this.startLoad();
    }
    if (!wasOpen) this.options.onOpenChange?.(true);
    this.options.onFocusInput?.(select && this.text.length > 0);
    if (this.text !== previousQuery || pageChanged) this.announceResults();
  }

  close(reason: PaletteCloseReason = 'api'): void {
    if (!this.opened) return;
    this.opened = false;
    this.text = '';
    this.stack = [ROOT_PAGE];
    this.params = {};
    this.range = { start: 0, end: 0 };
    this.loadToken++;
    this.setBusy(false);
    this.options.onOpenChange?.(false);
    this.options.onClose?.(reason);
  }

  toggle(options: PaletteOpenOptions = {}): void {
    if (this.opened) this.close('api');
    else this.open(options);
  }

  /** Applies typed input. */
  setQuery(value: string): void {
    if (!this.opened) return;
    const next = this.truncate(value);
    if (next === this.text) return;
    this.text = next;
    this.placeSelection(false);
    this.options.onQueryChange?.({ query: next, source: 'input' });
  }

  /** Backspace on an empty query: go up one level, or close when back navigation is disabled. */
  back(): 'page' | 'closed' | 'none' {
    if (!this.opened || this.text !== '' || this.stack.length <= 1)
      return 'none';
    if (this.options.allowBackToRoot === false) {
      this.close('back');
      return 'closed';
    }
    this.stack = this.stack.slice(0, -1);
    this.params = {};
    this.options.onPageChange?.({
      page: this.page,
      path: this.stack,
      source: 'back',
    });
    this.startLoad();
    this.announceResults();
    return 'page';
  }

  /**
   * Handles the palette hotkey. preventDefault is always called. When the
   * palette is closed it opens; otherwise `override` (a per-binding setting)
   * or `hotkeyWhenOpen` decides the action.
   */
  handleHotkey(
    event?: { preventDefault(): void },
    override?: HotkeyWhenOpen,
  ): HotkeyOutcome {
    event?.preventDefault();
    if (!this.opened) {
      this.open();
      return 'opened';
    }
    const action = override ?? this.options.hotkeyWhenOpen ?? 'toggle';
    if (action === 'toggle') this.close('hotkey');
    else if (action === 'refocus') {
      this.placeSelection(true);
      this.options.onFocusInput?.(true);
    } else if (action === 'reset') this.reset();
    return action;
  }

  private reset(): void {
    const hadQuery = this.text !== '';
    const wasNested = this.page !== ROOT_PAGE;
    this.text = '';
    this.stack = [ROOT_PAGE];
    this.params = {};
    this.placeSelection(false);
    if (hadQuery)
      this.options.onQueryChange?.({ query: '', source: 'reset' });
    if (wasNested) {
      this.options.onPageChange?.({
        page: ROOT_PAGE,
        path: this.stack,
        source: 'reset',
      });
      this.startLoad();
      this.options.onAnnounce?.(`Showing ${this.titleOf(ROOT_PAGE)}`);
    }
    this.options.onFocusInput?.(false);
    this.announceResults();
  }

  private lookup(id: string): PalettePage | undefined {
    const pages = this.options.pages;
    return pages && Object.hasOwn(pages, id) ? pages[id] : undefined;
  }

  private titleOf(id: string): string {
    return id === ROOT_PAGE
      ? (this.options.title ?? 'Commands')
      : (this.lookup(id)?.title ?? id);
  }

  private warn(message: string): void {
    (this.options.warn ?? ((text) => console.warn(text)))(message);
  }

  /** Builds the history stack (root first) for a page id by walking its parents. */
  private resolveStack(id: string): string[] {
    if (id === ROOT_PAGE) return [ROOT_PAGE];
    const page = this.lookup(id);
    if (!page) {
      this.warn(`Unknown palette page "${id}"; falling back to the root page.`);
      return [ROOT_PAGE];
    }
    const chain = [id];
    let parent = page.parent;
    while (parent !== undefined && parent !== ROOT_PAGE) {
      const found = this.lookup(parent);
      if (!found || chain.includes(parent)) {
        this.warn(
          `Palette page "${id}" has a missing or cyclic parent "${parent}"; history starts at the root page.`,
        );
        break;
      }
      chain.unshift(parent);
      parent = found.parent;
    }
    return [ROOT_PAGE, ...chain];
  }

  private truncate(value: string): string {
    const max = Math.max(0, this.options.maxQueryLength ?? 256);
    if (value.length <= max) return value;
    let cut = value.slice(0, max);
    const last = cut.charCodeAt(cut.length - 1);
    if (last >= 0xd800 && last <= 0xdbff) cut = cut.slice(0, -1);
    return cut;
  }

  private placeSelection(select: boolean): void {
    const end = this.text.length;
    this.range = { start: select ? 0 : end, end };
  }

  private announceResults(): void {
    if (!this.options.resultCount) return;
    const count = this.options.resultCount(this.text, this.page);
    this.options.onAnnounce?.(`${count} result${count === 1 ? '' : 's'}`);
  }

  private setBusy(value: boolean): void {
    if (this.busy === value) return;
    this.busy = value;
    this.options.onLoadingChange?.(value);
  }

  private startLoad(): void {
    const token = ++this.loadToken;
    const load = this.lookup(this.page)?.load;
    if (!load) {
      this.setBusy(false);
      return;
    }
    const params = this.params;
    this.setBusy(true);
    const finish = (): void => {
      if (token === this.loadToken) this.setBusy(false);
    };
    void Promise.resolve()
      .then(() => load(params))
      .then(finish, (error: unknown) => {
        finish();
        this.warn(`Palette page "${this.page}" failed to load: ${String(error)}`);
      });
  }
}