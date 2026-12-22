/** Runs `checkValidity` on ElementInternals; `undefined` where it is missing (jsdom). */
export function isInternalsValid(
  internals: ElementInternals | null | undefined,
): boolean | undefined {
  return internals?.checkValidity?.();
}
