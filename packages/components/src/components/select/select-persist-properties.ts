import type { PropertyDeclarations } from 'lit';
import { type WarSelectState, persistAdapter, type WarSelectPersistTarget, type WarSelectStateKey } from './select-storage.js';
import { SelectApi } from './select-api.js';


/** Persistence, history and recent search properties with their defaults. */
export abstract class SelectPersistProperties extends SelectApi {
  static override properties: PropertyDeclarations = {
    initialState: { attribute: false },
    persistKey: { attribute: 'persist-key' },
    persistNamespace: { attribute: 'persist-namespace' },
    persistAdapter: { attribute: 'persist-adapter' },
    persistKeys: { attribute: false },
    persistDebounce: { type: Number, attribute: 'persist-debounce' },
    persistTtl: { type: Number, attribute: 'persist-ttl' },
    persistExclude: { attribute: false },
    persistConsent: { attribute: false },
    stateVersion: { type: Number, attribute: 'state-version' },
    migrate: { attribute: false },
    syncTabs: { type: Boolean, attribute: 'sync-tabs' },
    urlParam: { attribute: 'url-param' },
    urlEncoding: { attribute: 'url-encoding' },
    historyMode: { attribute: 'history-mode' },
    resetTarget: { attribute: 'reset-target' },
    clearOnReset: { type: Boolean, attribute: 'clear-on-reset' },
    recentSearches: { attribute: false },
    recentSearchesMax: { type: Number, attribute: 'recent-searches-max' },
    undoDepth: { type: Number, attribute: 'undo-depth' },
    undoTimeout: { type: Number, attribute: 'undo-timeout' },
    prompt: { state: true },
  };


  /** State applied before the first render. */
  declare initialState: WarSelectState | undefined;

  /** Name of the stored entry; setting it turns persistence on. */
  declare persistKey: string | undefined;

  declare persistNamespace: string | undefined;

  declare persistAdapter: WarSelectPersistTarget | undefined;

  /** Parts of the state that are stored; `value` by default. */
  declare persistKeys: readonly WarSelectStateKey[] | undefined;

  declare persistDebounce: number | undefined;

  /** Milliseconds after which a stored entry is ignored. */
  declare persistTtl: number | undefined;

  /** Values that are never stored. */
  declare persistExclude: ((value: unknown) => boolean) | undefined;

  /** `false` stops writing and removes what was stored. */
  declare persistConsent: boolean | undefined;

  declare stateVersion: number | undefined;

  declare migrate:
    ((state: WarSelectState, from: number) => WarSelectState) | undefined;

  declare syncTabs: boolean | undefined;

  declare urlParam: string | undefined;

  declare urlEncoding: 'repeat' | 'comma' | undefined;

  declare historyMode: 'replace' | 'push' | undefined;

  /** What a form reset restores. */
  declare resetTarget: 'default' | 'persisted' | undefined;

  declare clearOnReset: boolean | undefined;

  declare recentSearches: readonly string[] | undefined;

  /** How many searches are remembered; 0 turns the list off. */
  declare recentSearchesMax: number | undefined;

  /** How many removals can be undone; 0 turns undo off. */
  declare undoDepth: number | undefined;

  /** Milliseconds the undo prompt stays; 0 keeps it. */
  declare undoTimeout: number | undefined;

  declare protected prompt: string;
}
