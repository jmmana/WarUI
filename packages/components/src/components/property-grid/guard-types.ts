/** The types of the guard of unsaved changes. */

/** What the user chooses when changes would be lost. */
export type WarPropertyGuardChoice = 'save' | 'discard' | 'cancel';

/** What a prompt and `war-before-data-replace` are told. */
export interface WarPropertyGuardRequest {
  /** The data about to be bound. */
  readonly data: object;
  /** The paths with changes that would be lost. */
  readonly paths: readonly string[];
}

/** Asks the user in the place of the built-in dialog. */
export type WarPropertyGuardPrompt = (
  request: WarPropertyGuardRequest,
) => WarPropertyGuardChoice | Promise<WarPropertyGuardChoice>;

export interface WarPropertyReplaceOptions {
  /** Binds the data with no event and no prompt. */
  readonly force?: boolean;
}
