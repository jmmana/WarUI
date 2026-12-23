import type { WarButton } from '../../components/button/war-button.js';

/**
 * Calls `callback` when one of `attributes` changes on the host or an
 * ancestor; returns the function that stops watching.
 */
export function createAncestorObserver(
  host: WarButton,
  attributes: string[],
  callback: () => void,
): () => void {
  if (typeof MutationObserver === 'undefined') return () => undefined;
  const observer = new MutationObserver(callback);
  for (
    let node: Element | null = host;
    node;
    node = node.parentElement
  )
    observer.observe(node, { attributes: true, attributeFilter: attributes });
  return () => observer.disconnect();
}
