import type { PropertyValues } from 'lit';
import type { WarListBoxInput } from './list-box-model.js';
import type { WarListBoxState } from './list-box-types.js';
import { catalog } from './list-box-constants.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes now for WarListBox. */
export function now(host: ListBoxHost): number {
  return host.clock ? host.clock() : Date.now();
}

/** Executes send for WarListBox. */
export function send(host: ListBoxHost, name: string, detail: unknown, cancelable = false): boolean {
  host.eventLog.push({ type: `war-${name}`, at: host.now(), detail });
  if (host.eventLog.length > 50) host.eventLog.shift();
  return host.emit(name, detail, { cancelable });
}

/** Executes fail for WarListBox. */
export function fail(host: ListBoxHost, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  if (host.thrown === message) return;
  host.thrown = message;
  queueMicrotask(() => {
    host.send('error', { message });
    host.requestUpdate();
  });
}

/** Executes retry for WarListBox. */
export function retry(host: ListBoxHost): void {
  host.thrown = '';
  if (host.loadItems) void host.search(host.query);
  host.requestUpdate();
}

/** Executes later for WarListBox. */
export function later(host: ListBoxHost, key: string, run: () => void, ms: number): void {
  clearTimeout(host.timers.get(key));
  host.timers.set(
    key,
    setTimeout(() => {
      host.timers.delete(key);
      run();
    }, ms),
  );
}

/** Executes more for WarListBox. */
export async function more(host: ListBoxHost): Promise<void> {
  if (!host.loadMore) {
    host.pages += 1;
    host.requestUpdate();
    return;
  }
  if (host.busy) return;
  host.busy = true;
  host.requestUpdate();
  try {
    const page = await host.loadMore(host.items.length);
    host.items = [...host.items, ...page];
  } catch (error) {
    host.fail(error);
  } finally {
    host.busy = false;
    host.requestUpdate();
  }
}

/** Executes getState for WarListBox. */
export function getState(host: ListBoxHost): WarListBoxState {
  return {
    value: [...host.value],
    query: host.query,
    active: host.activeValue,
    expandedKeys: [...(host.expandedKeys ?? [])],
    collapsedGroups: [...host.collapsed],
    scrollTop:
      host.renderRoot?.querySelector<HTMLElement>('.list')?.scrollTop ?? 0,
  };
}

/** Executes setState for WarListBox. */
export function setState(host: ListBoxHost, state: Partial<WarListBoxState>): void {
  if (state.value) host.value = [...state.value];
  if (state.query !== undefined) host.query = state.query;
  if (state.active !== undefined) host.activeValue = state.active;
  if (state.expandedKeys) host.expandedKeys = [...state.expandedKeys];
  if (state.collapsedGroups) host.collapsed = new Set(state.collapsedGroups);
  host.requestUpdate();
  void host.updateComplete.then(() => {
    const list = host.renderRoot.querySelector<HTMLElement>('.list');
    if (list && state.scrollTop !== undefined) {
      list.scrollTop = state.scrollTop;
      host.scrollTopValue = state.scrollTop;
      host.requestUpdate();
    }
  });
}

/** Computes model for WarListBox. */
export function model(host: ListBoxHost): unknown {
  return host.adapter ? host.adapter.fromModel(host.items) : host.items;
}

/** Updates model on WarListBox. */
export function setModel(host: ListBoxHost, source: unknown): void {
  host.items = host.adapter
    ? host.adapter.toModel(source as never)
    : (source as WarListBoxInput[]);
}

/** Executes diagnostics for WarListBox. */
export function diagnostics(host: ListBoxHost): { renders: number; lastRenderMs: number; items: number; nodes: number; timers: number; } {
  return {
    renders: host.renders,
    lastRenderMs: host.lastRenderMs,
    items: host.entries.length,
    nodes: host.renderRoot.querySelectorAll('[data-value]').length,
    timers: host.timers.size,
  };
}

/** Executes destroy for WarListBox. */
export function destroy(host: ListBoxHost): void {
  host.undoStack = [];
  host.redoStack = [];
  host.eventLog.length = 0;
  host.entriesCache = null;
  host.remove();
}

/** Executes willUpdate for WarListBox. */
export function willUpdate(host: ListBoxHost, changed: PropertyValues<WarListBox>): void {
  host.renderStart = performance.now();
  if (!host.hasUpdated) host.initial ??= [...host.value];
  if (changed.has('locale' as never) && host.locale)
    void catalog.load(host.locale).then(
      () => {
        host.requestUpdate();
        host.send('locale-change', { locale: host.locale });
      },
      () => undefined,
    );
  if (changed.has('loadItems' as never) && host.loadItems)
    void host.search(host.query);
}

/** Executes firstUpdated for WarListBox. */
export function firstUpdated(host: ListBoxHost): void {
  if (host.scrollToSelected && host.value[0]) host.setActive(host.value[0]);
}

/** Executes updated for WarListBox. */
export function updated(host: ListBoxHost, changed: PropertyValues<WarListBox>): void {
  host.renders += 1;
  host.lastRenderMs = performance.now() - host.renderStart;
  if (host.renderBudget > 0 && host.lastRenderMs > host.renderBudget)
    host.send('budget', {
      ms: host.lastRenderMs,
      budget: host.renderBudget,
    });
  if (
    host.scrollToSelected &&
    changed.has('value' as never) &&
    host.value[0] &&
    host.hasUpdated
  )
    host.scrollTo_(host.value[0]);
  const data = new FormData();
  for (const value of host.value) data.append(host.name, value);
  setInternalsFormValue(
    host.internals,
    host.disabled || !host.name ? null : data,
    host.value.join(','),
  );
  const errors = host.errors;
  setInternalsValidity(
    host.internals,
    errors.length ? { customError: true } : {},
    errors[0] ?? '',
  );
  const states = getCustomStates(host.internals);
  if (states)
    for (const [name, on] of [
      ['dirty', host.dirty],
      ['selected', host.value.length > 0],
      ['invalid', host.showInvalid],
      ['busy', host.busy || host.loading],
    ] as const) {
      if (on) states.add(name);
      else states.delete(name);
    }
}

/** Executes loadLazy for WarListBox. */
export function loadLazy(host: ListBoxHost): void {
  if (!host.loadFeature || host.lazyRequested) return;
  host.lazyRequested = true;
  void host.loadFeature().then(
    (template) => {
      host.lazyTemplate = template;
      host.requestUpdate();
    },
    (error: unknown) => host.fail(error),
  );
}
