/** The types of `updateSource` and of its conflicts. */

/**
 * `rebaseClean` (unset) takes the new values where nothing was edited and
 * raises a conflict where it was; `keepLocal` raises none; `replaceAll`
 * binds the new data and forgets the edits.
 */
export type WarPropertyUpdatePolicy =
  'rebaseClean' | 'replaceAll' | 'keepLocal';

export interface WarPropertyUpdateOptions {
  readonly policy?: WarPropertyUpdatePolicy;
}

/** A property edited here and changed in the source too. */
export interface WarPropertySourceConflict {
  readonly path: string;
  readonly original: unknown;
  readonly local: unknown;
  /** Undefined when the source took the key away. */
  readonly remote: unknown;
}
