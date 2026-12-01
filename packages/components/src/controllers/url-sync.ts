import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';

export type UrlSyncMode = 'off' | 'read' | 'read-write';

export interface PaletteUrlState {
  page?: string;
  query?: string;
}

const DEFAULT_PARAM = 'palette';
const QUERY = 'q';

function hashParams(url: URL): URLSearchParams {
  return new URLSearchParams(url.hash.slice(1));
}

/**
 * Reads ?palette=themes&q=dark (or the same pairs in the hash) from an absolute
 * URL. Returns undefined when the parameter is absent. Values are plain text and
 * must be rendered with textContent, never as HTML.
 */
export function readPaletteUrl(
  href: string,
  param: string = DEFAULT_PARAM,
): PaletteUrlState | undefined {
  const url = new URL(href);
  for (const params of [url.searchParams, hashParams(url)]) {
    const page = params.get(param);
    if (page === null) continue;
    const query = params.get(QUERY);
    return {
      ...(page ? { page } : {}),
      ...(query ? { query } : {}),
    };
  }
  return undefined;
}

/**
 * Returns the path, search and hash for the URL with the palette parameters set
 * (state given) or removed (null). Unrelated parameters are preserved.
 */
export function writePaletteUrl(
  href: string,
  param: string,
  state: PaletteUrlState | null,
): string {
  const url = new URL(href);
  const hash = hashParams(url);
  const owned = url.searchParams.has(param) || hash.has(param);
  if (hash.has(param)) {
    hash.delete(param);
    hash.delete(QUERY);
    url.hash = hash.toString();
  }
  if (owned) url.searchParams.delete(QUERY);
  url.searchParams.delete(param);
  if (state) {
    url.searchParams.set(param, state.page ?? '');
    if (state.query) url.searchParams.set(QUERY, state.query);
  }
  return url.pathname + url.search + url.hash;
}

export interface UrlSyncOptions {
  /** Defaults to 'off'. Opening from the URL is always opt-in. */
  mode: () => UrlSyncMode | undefined;
  /** Parameter name. Defaults to "palette". */
  param?: () => string | undefined;
  open: (state: PaletteUrlState) => void;
  close: () => void;
  /** Known page ids. Unknown pages fall back to the root page. */
  pages?: () => readonly string[] | undefined;
}

/**
 * Opens the palette from the URL on mount, and in read-write mode on popstate.
 * History entries are never pushed: writes use history.replaceState. Nothing runs
 * during SSR because host callbacks only fire on the client.
 */
export class UrlSyncController implements ReactiveController {
  private listening?: Window;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: UrlSyncOptions,
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    const win = this.host.ownerDocument.defaultView;
    const mode = this.options.mode() ?? 'off';
    if (!win || mode === 'off') return;
    this.readFrom(win);
    if (mode === 'read-write') {
      win.addEventListener('popstate', this.onPopState);
      this.listening = win;
    }
  }

  hostDisconnected(): void {
    this.listening?.removeEventListener('popstate', this.onPopState);
    this.listening = undefined;
  }

  /** Mirrors the palette state into the URL. Only acts in read-write mode. */
  sync(state: PaletteUrlState & { open: boolean }): void {
    const win = this.host.ownerDocument.defaultView;
    if (!win || this.options.mode() !== 'read-write') return;
    const next = writePaletteUrl(
      win.location.href,
      this.param(),
      state.open
        ? {
            ...(state.page ? { page: state.page } : {}),
            ...(state.query ? { query: state.query } : {}),
          }
        : null,
    );
    const { pathname, search, hash } = win.location;
    if (next !== pathname + search + hash)
      win.history.replaceState(win.history.state, '', next);
  }

  private param(): string {
    return this.options.param?.() || DEFAULT_PARAM;
  }

  private readFrom(win: Window): boolean {
    const state = readPaletteUrl(win.location.href, this.param());
    if (!state) return false;
    const pages = this.options.pages?.();
    const known = !state.page || !pages || pages.includes(state.page);
    this.options.open({
      ...(known && state.page ? { page: state.page } : {}),
      ...(state.query ? { query: state.query } : {}),
    });
    return true;
  }

  private readonly onPopState = (): void => {
    const win = this.listening;
    if (!win || this.options.mode() !== 'read-write') return;
    if (!this.readFrom(win)) this.options.close();
  };
}