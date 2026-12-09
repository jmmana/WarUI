import { createDiagramModel } from '@warlockcode/warui-core';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

const node = (id: string, x: number, y: number, parentId: string) => ({
  id, type: 'service', x, y, width: 100, height: 40, parentId, data: { label: id },
});
const group = (id: string, label: string) => ({
  id, type: 'group', x: 0, y: 0, width: 100, height: 60, isGroup: true, data: { label },
});

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F04',
  title: 'Collapse and expand a group',
  description:
    'collapseGroup(), expandGroup() and toggleGroup() hide or restore the children; a collapsed group shrinks to collapsedSize and shows how many nodes it hides. The chevron, Space and Shift+Arrow keys toggle it.',
  expectedBehavior:
    'Clicking the chevron hides the children and shrinks the group. Expanding restores the children where they were. The readout lists each collapse and expand event once.',
  controls: [
    { name: 'collapsedWidth', label: 'Collapsed width', type: 'number', default: 160, min: 100, max: 260 },
    { name: 'collapsedHeight', label: 'Collapsed height', type: 'number', default: 40, min: 30, max: 80 },
  ],
  setup(element, values, target) {
    const doc = target.ownerDocument;
    element.model = createDiagramModel({
      nodes: [
        group('intake', 'Intake'),
        node('web', 40, 60, 'intake'), node('api', 180, 60, 'intake'),
        group('core', 'Core'),
        node('rules', 40, 220, 'core'), node('queue', 180, 220, 'core'), node('store', 320, 220, 'core'),
        group('out', 'Delivery'),
        node('mail', 460, 60, 'out'), node('hook', 460, 140, 'out'),
      ],
      connectors: [
        { id: 'a', source: { nodeId: 'api' }, target: { nodeId: 'rules' } },
        { id: 'b', source: { nodeId: 'store' }, target: { nodeId: 'mail' } },
      ],
    });
    element.collapsedSize = {
      width: Number(values.collapsedWidth ?? 160),
      height: Number(values.collapsedHeight ?? 40),
    };
    element.fitToContent();
    const button = (text: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', run);
      return b;
    };
    const log = doc.createElement('ol');
    log.setAttribute('aria-label', 'Group events');
    log.setAttribute('aria-live', 'polite');
    for (const name of ['collapse', 'expand'] as const)
      element.addEventListener(`war-group-${name}`, (event) => {
        const li = doc.createElement('li');
        li.textContent = `${name}: ${(event as CustomEvent<{ id: string }>).detail.id}`;
        log.prepend(li);
      });
    target.append(
      button('Collapse all', () => element.collapseAllGroups()),
      button('Expand all', () => element.expandAllGroups()),
      log,
    );
  },
});
