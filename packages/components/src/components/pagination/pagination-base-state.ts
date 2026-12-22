import { LocalizeController } from '../../controllers/localize-controller.js';
import { type WarPaginationSource, type WarPaginationBreakpoint } from './pagination-types.js';
import { type WarPaginationResponse } from './pagination-data.js';
import { onViewport, activeBreakpoint } from './pagination-state.js';
import { getPaginationHost } from './pagination-host.js';
import { getDirection, getMessage, text, loadLocale } from './pagination-locale.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state fields, locale helpers and breakpoint accessors of the pagination. */
export class PaginationStateBase extends WarElement {
  protected readonly localize = new LocalizeController(this);

  protected warned = '';

  protected rangeKey: string | undefined;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected debounceTimer: ReturnType<typeof setTimeout> | undefined;

  protected debounced: { page: number; source: WarPaginationSource } | undefined;

  protected guard = 0;

  protected abort: AbortController | undefined;

  protected requestId = 0;

  protected loadedPage: number | undefined;

  protected readonly pages = new Map<string, WarPaginationResponse>();

  protected readonly cursors = new Map<number, string>();

  protected unbind: (() => void) | undefined;

  protected syncing = false;

  protected configWarnings: string[] = [];

  protected resize: ResizeObserver | undefined;

  protected defaults = { page: 1, pageSize: 10 };

  protected sentinel: IntersectionObserver | undefined;

  protected watched: Element | undefined;

  protected refocus: string | undefined;

  protected readonly onViewport = (): void => onViewport(getPaginationHost(this));

  /** The narrowest breakpoint rule that currently applies. */
  get activeBreakpoint(): WarPaginationBreakpoint | undefined { return activeBreakpoint(getPaginationHost(this)); }

  getDirection(): 'ltr' | 'rtl' { return getDirection(getPaginationHost(this)); }

  /**
   * Instance, then full tag, then language, then built-in message.
   * @exception sync-public-contract Synchronous element member; callers: war-pagination.test.ts.
   */
  getMessage(key: string, values: Record<string, string | number> = {},): string { return getMessage(getPaginationHost(this), key, values); }

  /** Translated message with its values filled in. */
  protected text(key: string, values: Record<string, string | number> = {},): string { return text(getPaginationHost(this), key, values); }

  /** Loads a locale pack on demand; resolves false when it cannot load. */
  protected loadLocale(): void { loadLocale(getPaginationHost(this)); }
}
