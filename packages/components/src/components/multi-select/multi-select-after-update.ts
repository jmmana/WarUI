import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import type { PropertyValues } from 'lit';
import { handleRunAsync } from './multi-select-data-source.js';
import { syncForm } from './multi-select-form.js';
import { handleStateChange } from './multi-select-open-state.js';
import { applySlots } from './multi-select-theming.js';
import { measureRendered } from './multi-select-virtual-scroll.js';

/** Reports the active option when it changed. */
export function announceActiveOption(host: MultiSelectHost) {
  if (host.tracker.index !== host.lastActive) {
    host.lastActive = host.tracker.index;
    const o = host.results[host.tracker.index];
    host.emit('active-change', {
      activeIndex: host.tracker.index,
      activeOption: o?.label,
    });
  }
}

/** Prepares the search index and fires the ready event once. */
export function fireReadyOnFirstUpdate(host: MultiSelectHost) {
  if (!host.readyFired && host.prepareIndex !== 'lazy') {
    const run = (): void => host.prepareSearchIndex();
    if (host.prepareIndex === 'idle' && 'requestIdleCallback' in globalThis)
      (
        globalThis as unknown as {
          requestIdleCallback: (cb: () => void) => void;
        }
      ).requestIdleCallback(run);
    else run();
  }
  if (!host.readyFired) {
    host.readyFired = true;
    host.hydrated = true;
    host.emit('ready', {
      initialValue: [...host.model.values],
      optionCount: host.results.length,
    });
  }
}

/** Restores the saved state once, then saves on later changes. */
export function restorePersistedOnce(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>) {
  if (host.persistence) {
    if (!host.persistReady) {
      host.persistReady = true;
      host.restorePersisted();
    } else if (changed.has('value')) host.persistNow();
  }
}

/** Mirrors the open, focused and validity state onto host attributes. */
export function syncSelectAttributes(host: MultiSelectHost) {
  host.toggleAttribute('data-mobile', host.mobileNow);
  host.style.setProperty(
    '--war-ms-panel-duration',
    host.animation === 'none' ? '0ms' : `${host.animationDuration}ms`,
  );
  host.toggleAttribute('data-safe-area', host.respectSafeArea);
  if (host.announcement !== host.lastLogged) {
    host.lastLogged = host.announcement;
    host.announcementLog.add(host.announcement);
  }
  host.toggleAttribute('data-focused', host.focused);
  host.toggleAttribute('data-open', host.open);
  host.toggleAttribute('data-disabled', host.disabled || host.isFormDisabled);
  host.toggleAttribute('data-readonly', host.readonly);
  host.toggleAttribute('data-loading', host.source?.state === 'loading');
  host.toggleAttribute('data-invalid', host.errors.length > 0);
  host.toggleAttribute('data-user-invalid', host.errorsVisible);
  host.toggleAttribute('data-pending', host.asyncRunner.pending);
  applySlots(host);
  host.toggleAttribute('data-filled', host.model.values.length > 0);
  host.setAttribute('data-state', host.uiState);
  measureRendered(host);
}

/** Moves focus back to the roving chip after a render. */
export function restoreRovingFocus(host: MultiSelectHost) {
  if (host.roveFocus) {
    host.roveFocus = false;
    const active = host.tracker.active;
    if (host.focusStrategy === 'roving' && host.open && active)
      host.renderRoot
        .querySelector<HTMLElement>(`#${host.uid}-opt-${active.id}`)
        ?.focus();
  }
}

/** Re-syncs the form value and validity when a form property changed. */
export function syncFormValidity(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>) {
  if (
    changed.has('name') ||
    changed.has('required') ||
    changed.has('disabled') ||
    changed.has('value') ||
    changed.has('minSelected') ||
    changed.has('maxSelected') ||
    changed.has('validators') ||
    changed.has('validateDeps') ||
    changed.has('siblings') ||
    changed.has('errorMessages') ||
    changed.has('allowOrphans') ||
    changed.has('submitValue') ||
    changed.has('submitFormat') ||
    changed.has('serializeMode') ||
    changed.has('delimiter') ||
    changed.has('schemaAdapter') ||
    changed.has('dirtyCompare') ||
    changed.has('invalid') ||
    changed.has('locale') ||
    changed.has('messages')
  ) {
    if (changed.has('value') && host.serverErrorClearOn === 'change')
      host.serverIssues = [];
    syncForm(host);
    if (changed.has('value')) handleRunAsync(host);
    handleStateChange(host);
  }
}
