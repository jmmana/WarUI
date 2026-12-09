import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A20-F03',
  title: 'Pointer interaction events',
  description: 'Click, double-click, context menu and hover events name their target: node, link, port, column or canvas.',
  expectedBehavior: 'Hovering a port logs item-pointer-enter with targetType port and its column id; right-clicking logs item-context-menu; empty canvas logs canvas-click.',
  controls: [
    { name: 'pointerBubbling', label: 'Also report the owning table', type: 'checkbox', default: false },
  ],
  events: ['item-click', 'item-double-click', 'item-context-menu', 'item-pointer-enter', 'item-pointer-leave', 'canvas-click', 'canvas-context-menu'],
  apply(element, values) {
    (element as unknown as { pointerBubbling: boolean }).pointerBubbling = values.pointerBubbling === true;
  },
});
