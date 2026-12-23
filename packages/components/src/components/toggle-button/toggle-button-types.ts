/** Where a pressed-state change came from. */
export type WarToggleSource = 'pointer' | 'keyboard' | 'programmatic';

/** `detail` of `war-input` and `war-change`. */
export interface WarToggleChangeDetail {
  pressed: boolean;
  previousPressed: boolean;
  value: string;
  source: WarToggleSource;
  /** `mouse`, `touch` or `pen` for pointer activations. */
  pointerType?: string;
}

/** One entry of the optional transition history. */
export interface WarToggleHistoryEntry {
  pressed: boolean;
  previousPressed: boolean;
  source: WarToggleSource;
  timestamp: number;
}

/** Maximum number of transitions kept while `track-history` is on. */
export const WAR_TOGGLE_HISTORY_LIMIT = 100;
