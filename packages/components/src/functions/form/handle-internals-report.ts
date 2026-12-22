/** Runs `reportValidity` on ElementInternals; `undefined` where it is missing (jsdom). */
export function handleInternalsReport(
  internals: ElementInternals | null | undefined,
): boolean | undefined {
  return internals?.reportValidity?.();
}
