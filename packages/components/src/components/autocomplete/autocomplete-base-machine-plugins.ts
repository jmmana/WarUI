import { AutocompleteBaseLocaleInput } from './autocomplete-base-locale-input.js';
import { type AutoCompleteListener, type AutoCompletePlugin } from './autocomplete-extend.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { emitEmptyPanelAnnouncement, canSend, getDebugTimeline, getEmptyPanelSummary, getEventLog, getKeyboardMap, getMachineState, applyBusUnsubscription, createBusSubscription, getPluginErrors, applyScrollToOption, emitSend, setHighlight, updatePluginList } from './autocomplete-machine-plugins.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseMachinePlugins extends AutocompleteBaseLocaleInput {
  /** The field as a state machine: `closed`, `open`, `loading`, `empty` or `error`. */
  getMachineState(): 'closed' | 'open' | 'loading' | 'empty' | 'error' { return getMachineState(getAutocompleteHost(this)); }

  /** Whether `send(event)` would do something in the current state. */
  canSend(event: 'open' | 'close' | 'clear' | 'select'): boolean { return canSend(getAutocompleteHost(this), event); }

  /** Moves the machine: `open`, `close`, `clear` or `select` (the highlighted option). */
  send(event: 'open' | 'close' | 'clear' | 'select'): boolean { return emitSend(getAutocompleteHost(this), event); }

  /** With `debug` on: request start, end and error events with their times, oldest first. */
  getDebugTimeline(): { phase: string; query: string; at: number }[] { return getDebugTimeline(getAutocompleteHost(this)); }

  /** The key bindings and the ARIA state the field uses right now. */
  getKeyboardMap(): { keys: Record<string, readonly string[]>; aria: ReturnType<WarAutocomplete['getA11yState']>; emptyPanel: Record<string, string>; } { return getKeyboardMap(getAutocompleteHost(this)); }

  /** Spoken summary of the empty-query sections, such as `3 recent, 2 pinned suggestions available`. Override with `emptyPanelSummary`. */
  getEmptyPanelSummary(): string { return getEmptyPanelSummary(getAutocompleteHost(this)); }

  /** Announces the empty-query summary to screen readers; returns the text. */
  announceEmptyPanel(): string { return emitEmptyPanelAnnouncement(getAutocompleteHost(this)); }

  /** With `debug` on: the last 200 events with their order and time, oldest first. */
  getEventLog(): readonly { name: string; sequence: number; timestamp: number; }[] { return getEventLog(getAutocompleteHost(this)); }

  /** Subscribes to an event by its short name (`change`, `open`, ...): same payload as `war-*`. */
  on(name: string, listener: AutoCompleteListener): () => void { return createBusSubscription(getAutocompleteHost(this), name, listener); }

  off(name: string, listener: AutoCompleteListener): void { applyBusUnsubscription(getAutocompleteHost(this), name, listener); }

  /** Registers a plugin; hooks and middleware join the chains in resolved order. */
  use(plugin: AutoCompletePlugin): WarAutocomplete { return updatePluginList(getAutocompleteHost(this), plugin); }

  /** Errors found when ordering the plugins (missing requires, conflicts, cycles). */
  get pluginErrors(): readonly string[] { return getPluginErrors(getAutocompleteHost(this)); }

  /** Moves the active option to an index or key and fires `highlight-change`. */
  setHighlight(keyOrIndex: number | string): boolean { return setHighlight(getAutocompleteHost(this), keyOrIndex); }

  /** Brings an option into view (and highlights it). */
  scrollToOption(key: number | string): boolean { return applyScrollToOption(getAutocompleteHost(this), key); }
}
