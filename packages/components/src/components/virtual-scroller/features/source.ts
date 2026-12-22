/** Source: loads a list in blocks through `fetchRange`. */
import { VirtualScrollerSource } from '../virtual-scroller-source.js';

/** Creates the block loader that replaces the list's idle stand-in. */
export function createSource(
  ...wiring: ConstructorParameters<typeof VirtualScrollerSource>
): VirtualScrollerSource {
  return new VirtualScrollerSource(...wiring);
}
