import { applyFindStep } from './search-box-query.js';
import { syncFind } from './search-box-query.js';
import { applyChosenEntry } from './search-box-suggestions.js';
import { setMenu } from './search-box-suggestions.js';
import { handleSearchRun } from './search-box-query.js';
import { msg } from './search-box-api.js';
import type { Entry } from './search-box-types.js';
import type { PropertyValues } from 'lit';
import type { SearchBoxHost } from './search-box-host.js';
import type { WarSearchBox } from './war-search-box.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Handles barcode-scanner timing and tooltip Escape dismissal before list navigation. */
function handlePreNavKey(host: SearchBoxHost, event: KeyboardEvent): boolean {
  if (host.scan) {
    if (event.key.length === 1) host.scanner.key(host.clock.now());
    else if (event.key === 'Enter' && host.scanner.finish(host.clock.now())) {
      event.preventDefault();
      host.status = msg(host, 'searchBoxScanned', { value: host.value });
      setMenu(host, false);
      handleSearchRun(host, 'scan');
      return true;
    }
  }
  if (event.key === 'Escape' && host.tip) {
    event.preventDefault();
    host.tip = undefined;
    return true;
  }
  return false;
}

/** Handles Escape dismissal, Enter selection/submit, and Tab/Right inline completion. */
function handleCommitKey(host: SearchBoxHost, event: KeyboardEvent, entries: Entry[], showing: boolean): void {
  const { key } = event;
  if (key === 'Escape') {
    if (host.menuOpen) {
      event.preventDefault();
      event.stopPropagation();
      setMenu(host, false);
    } else if (host.value) {
      event.preventDefault();
      event.stopPropagation();
      host.clear();
    } else if (host.open) {
      host.open = false;
    }
  } else if (key === 'Enter') {
    const active = showing ? entries[host.activeIndex] : undefined;
    if (active) {
      event.preventDefault();
      applyChosenEntry(host, active);
    } else if (host.findIn && host.findState.total) {
      applyFindStep(host, event.shiftKey ? -1 : 1);
      handleSearchRun(host, 'submit');
    } else {
      handleSearchRun(host, 'submit');
    }
  } else if (
    (key === 'Tab' || key === 'ArrowRight') &&
    host.ghost &&
    atEnd(host)
  ) {
    event.preventDefault();
    host.setValue(host.ghost, true);
  }
}

/** Handles Arrow/Home/End navigation or delegates Escape/Enter/Tab key actions. */
function handleNavKey(host: SearchBoxHost, event: KeyboardEvent, entries: Entry[], showing: boolean): void {
  const { key } = event;
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    const step = key === 'ArrowDown' ? 1 : -1;
    if (event.altKey || (!showing && host.value !== '' && !hasPopup(host))) {
      stepHistory(host, step === 1 ? 1 : -1, event);
      return;
    }
    event.preventDefault();
    if (!host.menuOpen) setMenu(host, true);
    else if (entries.length)
      host.activeIndex =
        (host.activeIndex + step + entries.length) % entries.length;
    else stepHistory(host, step === 1 ? 1 : -1, event);
    emitActiveAnnouncement(host);
  } else if (
    (key === 'Home' || key === 'End') &&
    showing &&
    host.activeIndex >= 0
  ) {
    event.preventDefault();
    host.activeIndex = key === 'Home' ? 0 : entries.length - 1;
  } else {
    handleCommitKey(host, event, entries, showing);
  }
}

/** Handles handleKey callback for WarSearchBox. */
export function handleKey(host: SearchBoxHost, event: KeyboardEvent): void {
  if (event.isComposing || host.composing) return;
  const mapped = `${event.altKey ? 'Alt+' : event.shiftKey ? 'Shift+' : ''}${event.key}`;
  const known = (host.constructor as unknown as typeof WarSearchBox).keymap.find((item) => item.key === mapped);
  if (known) host.emit('keydown', { key: known.key, action: known.action });
  if (handlePreNavKey(host, event)) return;
  const entries = host.entries;
  const showing = host.menuOpen && entries.length > 0;
  handleNavKey(host, event, entries, showing);
}

/** Executes hasPopup for WarSearchBox. */
export function hasPopup(host: SearchBoxHost): boolean {
  return host.entries.length > 0 || host.fetching;
}

/** Executes atEnd for WarSearchBox. */
export function atEnd(host: SearchBoxHost): boolean {
  const input = host.input;
  return !!input && input.selectionStart === input.value.length;
}

/** Executes stepHistory for WarSearchBox. */
export function stepHistory(host: SearchBoxHost, direction: -1 | 1, event: KeyboardEvent): void {
  const next = host.history.step(direction, host.value);
  if (next === undefined) return;
  event.preventDefault();
  host.setValue(next, true);
}

/** Executes announceActive for WarSearchBox. */
export function emitActiveAnnouncement(host: SearchBoxHost): void {
  const entries = host.entries;
  if (host.menuOpen && host.activeIndex < 0 && entries.length)
    host.status = msg(host, 'searchBoxSuggestionCount', {
      count: entries.length,
    });
}

/** Handles handleShortcut callback for WarSearchBox. */
export function handleShortcut(host: SearchBoxHost, event: KeyboardEvent): void {
  const combo = host.shortcut.toLowerCase();
  if (!combo || event.defaultPrevented) return;
  const parts = combo.split('+');
  const key = parts[parts.length - 1];
  const needsMod = parts.includes('mod');
  const hasMod = event.ctrlKey || event.metaKey;
  if (event.key.toLowerCase() !== key || needsMod !== hasMod) return;
  const target = event.composedPath()[0];
  const typing =
    target instanceof HTMLElement &&
    /^(input|textarea|select)$/i.test(target.tagName);
  if (typing && !needsMod) return;
  event.preventDefault();
  host.focus();
}

/** Executes formResetCallback for WarSearchBox. */
export function formResetCallback(host: SearchBoxHost): void {
  host.value = '';
}

/** Executes firstUpdated for WarSearchBox. */
export function firstUpdated(host: SearchBoxHost): void {
  if (host.value) syncFind(host);
}

/** Executes updated for WarSearchBox. */
export function updated(host: SearchBoxHost, changed: PropertyValues): void {
  if (changed.has('value') || changed.has('name'))
    setInternalsFormValue(host.internals, host.disabled ? null : host.value);
  if (changed.has('value') && host.lastQuery !== host.value) {
    host.lastQuery = host.value;
    if (changed.get('value') !== undefined) syncFind(host);
  }
  if (changed.has('filterIn') || changed.has('findIn')) syncFind(host);
  host.toggleAttribute('data-has-value', !!host.value);
  host.toggleAttribute('data-focused', host.focused);
  host.toggleAttribute('data-busy', host.loading || host.fetching);
  host.toggleAttribute('data-invalid', !!(host.error || host.fetchError));
  host.dataset.state = host.stateName;
  host.toggleAttribute('data-open', host.menuOpen);
  host.toggleAttribute('data-disabled', host.disabled);
  syncStates(host);
  syncTestIds(host);
  const locale = host.localize.locale;
  if (host.shownLocale && locale !== host.shownLocale) {
    host.answers.clear();
    host.emit('localechange', {
      locale,
      direction: host.localize.direction,
    });
  }
  host.shownLocale = locale;
}

/** Executes syncStates for WarSearchBox. */
export function syncStates(host: SearchBoxHost): void {
  const states = getCustomStates(host.internals);
  if (!states) return;
  const wanted: Record<string, boolean> = {
    focused: host.focused,
    open: host.menuOpen,
    busy: host.loading || host.fetching,
    invalid: !!(host.error || host.fetchError),
    filled: !!host.value,
    empty: host.stateName === 'empty',
    listening: host.listening,
  };
  for (const [name, on] of Object.entries(wanted)) {
    if (on) states.add(name);
    else states.delete(name);
  }
}

/** Executes syncTestIds for WarSearchBox. */
export function syncTestIds(host: SearchBoxHost): void {
  for (const node of host.renderRoot.querySelectorAll('[part]')) {
    if (host.testId)
      node.setAttribute(
        'data-testid',
        `${host.testId}-${node.getAttribute('part')}`,
      );
    else node.removeAttribute('data-testid');
  }
}

/** Executes willUpdate for WarSearchBox. */
export function willUpdate(host: SearchBoxHost, changed: PropertyValues): void {
  if (changed.has('open') && host.open)
    host.menuOpen = host.mode === 'palette' || host.menuOpen;
  if (changed.has('provider') || changed.has('suggestions'))
    host.answers.clear();
}
