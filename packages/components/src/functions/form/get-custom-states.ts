/** Returns the custom states set of ElementInternals; `undefined` where it is missing (jsdom). */
export function getCustomStates(
  internals: ElementInternals | null | undefined,
): CustomStateSet | undefined {
  return internals?.states;
}
