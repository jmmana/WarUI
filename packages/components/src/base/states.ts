import { getCustomStates } from '../functions/form/get-custom-states.js';
/**
 * Mirrors the active states of a component on the host: the `data-state` attribute always, and the
 * matching custom states (`:state(name)`) where the browser supports them.
 */
export function syncStateAttributes(
  host: Element,
  internals: ElementInternals | undefined,
  active: readonly string[],
  all: readonly string[],
): void {
  if (active.length) host.setAttribute('data-state', active.join(' '));
  else host.removeAttribute('data-state');
  const set = getCustomStates(internals);
  if (!set) return;
  for (const name of all) {
    try {
      if (active.includes(name)) set.add(name);
      else set.delete(name);
    } catch {
      // Older engines only accept dashed identifiers; `data-state` still applies.
    }
  }
}
