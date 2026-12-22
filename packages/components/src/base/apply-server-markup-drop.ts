/** Drops server markup that cannot be hydrated, except its styles, so Lit renders the host anew. */
export function applyServerMarkupDrop(host: HTMLElement): void {
  for (const node of Array.from(host.shadowRoot?.childNodes ?? []))
    if (node.nodeName !== 'STYLE') node.remove();
  // Lit's hydrate support names this flag differently in each of its builds.
  const flags = host as unknown as Record<string, boolean>;
  for (const flag of ['_$AG', '_$needsHydration'])
    if (flag in flags) flags[flag] = false;
}
