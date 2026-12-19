import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import type { WarPaginationSource, WarPaginationSizeStrategy, WarPaginationState, WarPaginationBeforeChange } from './pagination-types.js';
import type { PaginationHost } from './pagination-host.js';
import type { WarPagination } from './war-pagination.js';

/** Executes goTo for WarPagination. */
export function goTo(host: PaginationHost, page: number, source: WarPaginationSource = 'api'): boolean {
  if (host.disabled || host.isEmpty || host.pageCount === 0) return false;
  const next = host.clampPage(page);
  if (next === host.clampPage(host.page)) return false;
  if (
    host.dataSource &&
    host.maxCursorHistory !== undefined &&
    next > 1 &&
    next !== host.page + 1 &&
    host.cursors.size > 0 &&
    !host.cursors.has(next)
  )
    return false;
  return host.requestChange(next, host.rowsPerPage, source);
}

/** Executes setPageSize for WarPagination. */
export function setPageSize(host: PaginationHost, size: number | 'all', strategy: WarPaginationSizeStrategy = host.pageSizeStrategy, source: WarPaginationSource = 'api',): boolean {
  const all = size === 'all';
  const next = all ? host.totalItems : Math.floor(size);
  if (host.disabled || !next || next < 1) return false;
  if (next === host.rowsPerPage && all === host.allSelected) return false;
  const state = host.getState();
  const anchor =
    host.resolveAnchor?.(state) ?? (state.page - 1) * state.pageSize;
  const page =
    all || strategy === 'reset'
      ? 1
      : strategy === 'keep-page'
        ? state.page
        : Math.floor(anchor / next) + 1;
  return host.requestChange(page, next, source, all);
}

/** Executes requestChange for WarPagination. */
export function requestChange(host: PaginationHost, page: number, pageSize: number, source: WarPaginationSource, all = host.allSelected && pageSize === host.rowsPerPage,): boolean {
  const previous = host.getState();
  const guards: Promise<unknown>[] = [];
  let target = page;
  const detail: WarPaginationBeforeChange = {
    page,
    pageSize,
    previous,
    source,
    waitUntil: (guard) => void guards.push(guard),
    redirect: (to) => {
      target = to;
    },
  };
  const ticket = ++host.guard;
  const cancelled = () => {
    host.emit('change-cancelled', { page: target, pageSize, source });
  };
  if (!host.emit('before-change', detail, { cancelable: true })) {
    cancelled();
    return false;
  }
  const apply = () => host.apply(target, pageSize, all, previous, source);
  if (!guards.length) {
    apply();
    return true;
  }
  host.pending = true;
  host.emit('guard-start', { page: target });
  const settled = Promise.all(guards);
  const timeout = new Promise<never>((_, reject) => {
    if (host.guardTimeout > 0)
      setTimeout(() => reject(new Error('timeout')), host.guardTimeout);
  });
  void Promise.race([settled, timeout])
    .then((results) => !results.includes(false))
    .catch(() => false)
    .then((allowed) => {
      if (ticket !== host.guard) return;
      host.pending = false;
      host.emit('guard-end', { page: target, allowed });
      if (allowed) apply();
      else cancelled();
    });
  return true;
}

/** Executes apply for WarPagination. */
export function apply(host: PaginationHost, page: number, pageSize: number, all: boolean, previous: WarPaginationState, source: WarPaginationSource,): void {
  const sizeChanged =
    pageSize !== previous.pageSize || all !== host.allSelected;
  host.allSelected = all;
  if (!all) host.pageSize = pageSize;
  if (sizeChanged) {
    host.cursors.clear();
    host.emit('cursor-change', { history: [], reason: 'page-size' });
  }
  host.page = host.unknownTotal ? Math.max(1, page) : host.clampPage(page);
  const state = host.getState();
  const reasons: ('page' | 'page-size')[] = [];
  if (state.page !== previous.page) {
    reasons.push('page');
    host.emit('page-change', {
      index: host.toIndex(state.page),
      reason: source === 'reset' ? 'reset' : undefined,
      page: state.page,
      previousPage: previous.page,
      source,
    });
  }
  if (sizeChanged) {
    reasons.push('page-size');
    host.emit('page-size-change', {
      pageSize: state.pageSize,
      previousPageSize: previous.pageSize,
      page: state.page,
      all,
      source,
    });
  }
  host.emit('change', { ...state, previous, reasons, source });
  host.write();
  host.pushController(state);
  void host.load(previous.page);
}

/** Executes flush for WarPagination. */
export function flush(host: PaginationHost): boolean {
  const waiting = host.debounced;
  host.cancelPending();
  return waiting ? host.goTo(waiting.page, waiting.source) : false;
}

/** Executes cancelPending for WarPagination. */
export function cancelPending(host: PaginationHost): void {
  clearTimeout(host.debounceTimer);
  host.debounced = undefined;
}

/** Executes navigate for WarPagination. */
export function navigate(host: PaginationHost, page: number, source: WarPaginationSource): void {
  if (!(host.debounce > 0)) {
    host.goTo(page, source);
    return;
  }
  clearTimeout(host.debounceTimer);
  host.debounced = { page, source };
  host.debounceTimer = setTimeout(() => host.flush(), host.debounce);
}

/** Executes focusQuickJumper for WarPagination. */
export function focusQuickJumper(host: PaginationHost): void {
  host.shadowRoot?.querySelector<HTMLInputElement>('input')?.focus();
}

/** Executes first for WarPagination. */
export function first(host: PaginationHost): boolean {
  return host.goTo(1);
}

/** Executes previous for WarPagination. */
export function previous(host: PaginationHost): boolean {
  return host.goTo(host.page - 1);
}

/** Executes next for WarPagination. */
export function next(host: PaginationHost): boolean {
  return host.goTo(host.page + 1);
}

/** Executes last for WarPagination. */
export function last(host: PaginationHost): boolean {
  return host.goTo(host.pageCount);
}

/** Executes clampPage for WarPagination. */
export function clampPage(host: PaginationHost, page: number): number {
  if (Number.isNaN(page)) return 1;
  const count = host.unknownTotal
    ? Infinity
    : host.pageCount || (host.isEmpty ? 1 : Infinity);
  const applied = Math.max(1, Math.min(count, Math.floor(page)));
  return Number.isFinite(applied) ? applied : 1;
}

/** Executes onKeydown for WarPagination. */
export function onKeydown(host: PaginationHost, event: KeyboardEvent): void {
  const roving = host.focusStrategy === 'roving';
  if (!roving && !host.keyboardShortcuts) return;
  const controls = [
    ...host.shadowRoot!.querySelectorAll<HTMLElement>('[data-type]'),
  ].filter((element) => !element.hasAttribute('disabled'));
  const index = controls.indexOf(
    host.shadowRoot!.activeElement as HTMLElement,
  );
  if (index < 0) return;
  const rtl = host.localize.direction === 'rtl';
  const vertical = host.orientation === 'vertical';
  const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  if (event.key === forward || event.key === back) {
    const step = event.key === forward ? 1 : -1;
    const next =
      controls[(index + step + controls.length) % controls.length]!;
    if (roving)
      for (const control of controls)
        control.tabIndex = control === next ? 0 : -1;
    next.focus();
  } else if (host.keyboardShortcuts && event.key === 'Home') host.first();
  else if (host.keyboardShortcuts && event.key === 'End') host.last();
  else if (host.keyboardShortcuts && event.key === 'PageUp') host.previous();
  else if (host.keyboardShortcuts && event.key === 'PageDown') host.next();
  else return;
  event.preventDefault();
}

/** Executes jump for WarPagination. */
export function jump(host: PaginationHost, value: string = host.jumpValue): boolean {
  const text = value.trim();
  if (!text) return false;
  const requested = Number(normalizeDigits(text));
  const count = host.unknownTotal ? Infinity : host.pageCount;
  let error = '';
  if (!Number.isInteger(requested))
    error = host.text('paginationJumpInvalid');
  else if (
    host.jumperOutOfRange === 'reject' &&
    (requested < 1 || requested > count)
  )
    error = host.text('paginationJumpRange', {
      min: 1,
      max: count,
    });
  else error = host.validateJump?.(requested) ?? '';
  host.jumpError = error;
  if (error) {
    host.emit('jump-error', { value: text, message: error });
    return false;
  }
  host.jumpValue = '';
  const page = host.clampPage(requested);
  host.emit('jump', { requested, page });
  host.navigate(page, 'jumper');
  return true;
}
