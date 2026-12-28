/**
 * What the application draws for a node in an export (`exportNode`), cleaned
 * like the rest of the file. Loaded when `exportNode` is set.
 */
import type { DiagramHost } from '../diagram-host.js';
import { createSafeSvg } from '../export-sanitizer.js';

/** The child of the diagram that is slotted over a node, if any. */
function getSlottedElement(host: HTMLElement, id: string): Element | null {
  const name = `node:${id}`;
  return (
    [...host.children].find((child) => child.getAttribute('slot') === name) ??
    null
  );
}

/** Adds the application's drawing of each node to the cloned diagram. */
export function applyExportContent(host: DiagramHost, clone: Element): void {
  const draw = host.exportNode;
  if (!draw) return;
  for (const group of clone.querySelectorAll('g[data-node-id]')) {
    const node = host.model.getNode(group.getAttribute('data-node-id')!);
    if (!node) continue;
    let content: Element | undefined;
    try {
      const { width, height } = node;
      content = createSafeSvg(
        draw({
          node,
          width,
          height,
          element: getSlottedElement(host, node.id),
        }),
      );
    } catch (error) {
      // One failing node keeps its default drawing; the export goes on.
      console.warn(`war-diagram: exportNode failed for "${node.id}"`, error);
    }
    if (!content) continue;
    group
      .querySelectorAll(':scope > .node-label')
      .forEach((label) => label.remove());
    group.append(group.ownerDocument.importNode(content, true));
  }
}
