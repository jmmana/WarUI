/**
 * Drag and Alt+Arrow reordering of options.
 * Roadmap IDs: CHECK-A04-F10.
 */
import type { WarCheckboxGroup } from '../war-checkbox-group.js';
import type { CheckboxGroupInternals } from './internals.js';

export function reorder(
  host: WarCheckboxGroup,
  from: number,
  to: number,
): void {
  const h = host as unknown as CheckboxGroupInternals;
  const options = [...h.mappedOptions()];
  if (
    from < 0 ||
    to < 0 ||
    from >= options.length ||
    to >= options.length ||
    from === to
  )
    return;
  const [moved] = options.splice(from, 1);
  if (!moved) return;
  options.splice(to, 0, moved);
  h.options = options;
  h.normalizeCache = undefined;
  h.emit('checkbox-group-reorder', {
    options,
    moved: moved.value,
    from,
    to,
  });
  h.requestUpdate();
}

/** Handles Alt+ArrowUp/Down; true when the key was a reorder. */
export function altKey(
  host: WarCheckboxGroup,
  event: KeyboardEvent,
  index: number,
): boolean {
  if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key))
    return false;
  event.preventDefault();
  reorder(host, index, index + (event.key === 'ArrowUp' ? -1 : 1));
  return true;
}
