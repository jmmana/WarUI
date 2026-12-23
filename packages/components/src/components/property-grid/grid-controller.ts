/** What the grid does between renders and around its editors. */
import { checkOwnership, getRegion } from './binding.js';
import { getState } from './grid-state.js';
import { sendReports } from './grid-reports.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Text typed before a change of mode is committed under the old one. */
function commitTyped(host: WarPropertyGrid): void {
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
    if (host.commitMode !== 'input') return;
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

/** One per grid: mode switches, warnings, typing and what flipped. */
export function createController(host: WarPropertyGrid) {
  // Made now, so that the first announcement already has its region.
  getRegion(host);
  const typing = createTyping(host);
  const listen = (on: boolean) => {
    const method = on ? 'addEventListener' : 'removeEventListener';
    host.renderRoot[method]('input', typing.onInput);
    host.renderRoot[method]('focusout', typing.stop);
  };
  if (host.isConnected) listen(true);
  return {
    hostConnected: () => listen(true),
    hostDisconnected(): void {
      typing.stop();
      listen(false);
      // Nothing is committed; the host learns that edits were left waiting.
      if (getState(host).pending.size) host.onPendingChange?.(true);
    },
    willUpdate(): void {
      const state = getState(host);
      checkOwnership(state, host);
      if (state.mode && state.mode !== host.bindingMode) commitTyped(host);
      state.mode = host.bindingMode;
    },
    updated: () => sendReports(host),
  };
}
