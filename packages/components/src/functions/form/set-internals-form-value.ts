/** Sets the form value through ElementInternals; does nothing where `setFormValue` is missing (jsdom). */
export function setInternalsFormValue(
  internals: ElementInternals | null | undefined,
  ...args: Parameters<ElementInternals['setFormValue']>
): void {
  internals?.setFormValue?.(...args);
}
