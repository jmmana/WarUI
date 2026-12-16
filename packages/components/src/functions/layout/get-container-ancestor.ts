/** Returns the container ancestor. */
export function getContainerAncestor(
  host: HTMLElement,
  containerName?: string,
): HTMLElement | null {
  const view = host.ownerDocument.defaultView;
  let node: Element | null = host.parentElement;
  if (!node) {
    const root = host.getRootNode();
    node = root instanceof ShadowRoot ? root.host : null;
  }
  const targetName = containerName?.trim();
  while (node) {
    if (node instanceof HTMLElement) {
      const inlineType = node.style.containerType;
      const computed = view?.getComputedStyle(node);
      const cType = inlineType || computed?.getPropertyValue('container-type') || '';
      const hasType = cType.includes('inline-size') || cType.includes('size');
      if (hasType) {
        if (!targetName) return node;
        const inlineName = node.style.containerName;
        const cName = inlineName || computed?.getPropertyValue('container-name') || '';
        if (cName.split(/\s+/).includes(targetName)) return node;
      }
    }
    if (node.parentElement) {
      node = node.parentElement;
    } else {
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
  }
  return null;
}
