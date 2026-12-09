/** Finds the native control inside a WarUI element, descending open shadow roots. */
export function findInnerControl(
  host: Element,
  selector = 'input, textarea, select, button, [role="switch"], [role="button"]',
): HTMLElement | null {
  const queue: ParentNode[] = [host.shadowRoot ?? host];
  while (queue.length > 0) {
    const root = queue.shift() as ParentNode;
    const hit = root.querySelector<HTMLElement>(selector);
    if (hit) return hit;
    for (const child of Array.from(root.querySelectorAll('*')))
      if (child.shadowRoot) queue.push(child.shadowRoot);
  }
  return null;
}
