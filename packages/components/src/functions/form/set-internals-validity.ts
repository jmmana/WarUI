/** Sets validity through ElementInternals; does nothing where `setValidity` is missing (jsdom). */
export function setInternalsValidity(
  internals: ElementInternals | null | undefined,
  ...args: Parameters<ElementInternals['setValidity']>
): void {
  internals?.setValidity?.(...args);
}
