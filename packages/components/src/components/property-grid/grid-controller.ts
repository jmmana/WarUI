/** What the grid does between renders and around its editors. */
import { handleOwnership, getRegion } from './binding.js';
import { getState } from './grid-state.js';
import { sourceHooks } from './source-hook.js';
import { emitReports } from './grid-reports.js';
import { applyUnloadGuard, closeGuard } from './guard.js';
import { createRefreshTimer } from './refresh.js';
import { createSubscription } from './store.js';
import { updateSubscription } from './history-adapter.js';
import { closeLoads } from './lazy-values.js';
import { applySortRelease, isSortHeld } from './sort-hold.js';
import { applyLazyOptions } from './lazy-options.js';
import { applyDirection } from './localize.js';
import { handleElementKeydown } from './grid-keyboard.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Text typed before a change of mode is committed under the old one. */
function applyTyped(host: WarPropertyGrid): void {
  const state = getState(host);
  const typed = state.typing;
  state.typing = undefined;
  if (typed?.isConnected) typed.dispatchEvent(new Event('change'));
}

/** In `input` commit mode, commits while typing, after the debounce. */
function createTyping(host: WarPropertyGrid) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => clearTimeout(timer);
  const onInput = (event: Event) => {
    stop();
    // `autoResort: 'immediate'` needs the value while it is typed.
    const live =
      host.commitMode !== 'manual' && host.sorting?.autoResort === 'immediate';
    if (host.commitMode !== 'input' && !live) return;
    const input = event.composedPath()[0] as HTMLInputElement;
    if (!input.matches('[part="editor"], .swatch')) return;
    timer = setTimeout(
      () => {
        // A half typed number reads as empty: wait for the rest.
        if (!input.isConnected || input.validity?.badInput) return;
        input.dispatchEvent(new Event('change'));
        // Still typing: the next draw keeps the text as typed.
        getState(host).typing = input;
      },
      Math.max(0, host.commitDebounceMs),
    );
  };
  // Leaving the editor commits at once through its own `change`.
  return { onInput, stop };
}

/** A row that waited for its editor to close moves now. */
const createRelease = (host: WarPropertyGrid) => (): void => {
  if (!isSortHeld(host)) return;
  applySortRelease(host);
  host.requestUpdate();
};

/** What a new mode, ownership or set of descriptors asks for before a draw. */
function applyChangedOptions(host: WarPropertyGrid): void {
  const state = getState(host);
  handleOwnership(state, host);
  // New rules check again what was refused under the old ones.
  if (state.descriptors && state.descriptors !== host.descriptors)
    state.drafts.clear();
  state.descriptors = host.descriptors;
  if (state.mode && state.mode !== host.bindingMode) applyTyped(host);
  state.mode = host.bindingMode;
}

/** Adds or removes what the grid listens to. */
function createListener(
  host: WarPropertyGrid,
  typing: ReturnType<typeof createTyping>,
  release: () => void,
) {
  // On the element: its toolbar, its panel and what the app slots in.
  const onKeydown = (event: Event) =>
    handleElementKeydown(host, event as KeyboardEvent);
  return (on: boolean): void => {
    const method = on ? 'addEventListener' : 'removeEventListener';
    host.renderRoot[method]('input', typing.onInput);
    host.renderRoot[method]('focusout', typing.stop);
    host.renderRoot[method]('focusout', release);
    host[method]('keydown', onKeydown);
  };
}

/** One per grid: mode switches, warnings, typing and what flipped. */
export function createController(host: WarPropertyGrid) {
  applyLazyOptions(host);
  // Made now, so that the first announcement already has its region.
  getRegion(host);
  const typing = createTyping(host);
  const timer = createRefreshTimer(host);
  const subscription = createSubscription(host);
  const release = createRelease(host);
  const listen = createListener(host, typing, release);
  // Rows that change places take the focus with them.
  let focused: HTMLElement | null = null;
  if (host.isConnected) listen(true);
  return {
    hostConnected(): void {
      listen(true);
      timer.sync();
      subscription.sync();
    },
    hostDisconnected(): void {
      typing.stop();
      timer.stop();
      subscription.stop();
      updateSubscription(host);
      closeLoads(host);
      closeGuard(host);
      // An open transaction ends with no step; what was written stays.
      getState(host).transaction = undefined;
      listen(false);
      if (getState(host).pending.size) host.onPendingChange?.(true);
    },
    willUpdate(): void {
      sourceHooks.get(host)?.update();
      focused = (host.renderRoot as ShadowRoot).activeElement as HTMLElement;
      timer.sync();
      subscription.sync();
      applyChangedOptions(host);
      applyDirection(host);
    },
    updated(): void {
      updateSubscription(host);
      const now = (host.renderRoot as ShadowRoot).activeElement;
      if (!now && focused?.isConnected && !getState(host).pendingFocus)
        focused.focus();
      emitReports(host);
      applyUnloadGuard(host);
    },
  };
}
