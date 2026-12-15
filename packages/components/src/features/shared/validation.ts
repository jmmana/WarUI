/** A validator returns an error message, or empty/undefined/true when valid. */
export type WarValidator<V = unknown> = (
  value: V,
) =>
  | string
  | boolean
  | null
  | undefined
  | Promise<string | boolean | null | undefined>;

/** Runs validators in order and returns the first error message, or ''. */
export async function runValidators<V>(
  value: V,
  validators: readonly WarValidator<V>[] | null | undefined,
): Promise<string> {
  for (const validator of validators ?? []) {
    const result = await validator(value);
    if (typeof result === 'string' && result) return result;
    if (result === false) return 'invalid';
  }
  return '';
}
