/** Reads the text of the elements an aria attribute points to. */

/** Text content of the elements with these ids (space separated), looked up in the same tree as `host`. @exception default-path */
export function textOfIds(host: Element, ids: string | undefined): string {
  if (!ids?.trim()) return '';
  const root = host.getRootNode() as Document | ShadowRoot;
  return ids
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => (root.getElementById?.(id)?.textContent ?? '').trim())
    .filter(Boolean)
    .join(' ');
}
