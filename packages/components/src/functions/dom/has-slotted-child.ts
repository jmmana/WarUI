/**
 * Slot check shared by components that render fallback content for a named
 * slot. Used by war-button (intent icon). Weight: a few bytes.
 */

/** True when `host` has a light-DOM child assigned to the slot `name`. */
export function hasSlottedChild(host: Element, name: string): boolean {
  for (const child of host.children)
    if (child.getAttribute('slot') === name) return true;
  return false;
}
