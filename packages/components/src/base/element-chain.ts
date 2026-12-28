/** The element and its ancestors, crossing shadow roots. */
export function getElementChain(start: Element): Element[] {
  const elements: Element[] = [];
  let node: Node | null = start;
  while (node) {
    if (node.nodeType === 1) elements.push(node as Element);
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }
  return elements;
}
