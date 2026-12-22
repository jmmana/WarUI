/**
 * The configuration error alone, so that small helpers can throw it without
 * reaching the grid engine.
 */
/** A grid option or argument that cannot be used; `path` names it. */
export class GridConfigError extends Error {
  override name = 'GridConfigError';

  constructor(
    readonly path: string,
    message: string,
  ) {
    super(`${path}: ${message}`);
  }
}
