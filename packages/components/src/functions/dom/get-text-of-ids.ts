/** Returns the text of the elements with these space separated ids, looked up in the host's tree. @exception default-path: the toggle-button default render calls it. */
export function getTextOfIds(host: Element, ids: string | undefined): string {
  if (!ids?.trim()) return '';
  const root = host.getRootNode() as Document | ShadowRoot;
  return ids
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => (root.getElementById?.(id)?.textContent ?? '').trim())
    .filter(Boolean)
    .join(' ');
}
