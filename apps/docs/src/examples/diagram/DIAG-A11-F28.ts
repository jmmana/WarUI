import { createDiagramInteractionExample } from '../../lib/diagram-events-example.js';

export default createDiagramInteractionExample({
  featureId: 'DIAG-A11-F28',
  title: 'Fully read-only diagram mode',
  description: 'readOnly turns the diagram into a viewer: navigation and selection work, edits are blocked except on exception layers.',
  expectedBehavior: 'With readOnly on, dragging nodes and the toolbar edit commands do nothing and a View only badge shows; the Review node sits on an exception layer and stays draggable; turning readOnly off restores editing.',
  controls: [
    { name: 'readOnly', label: 'Read only', type: 'checkbox', default: true },
    { name: 'strictLock', label: 'Strict lock (block API changes too)', type: 'checkbox', default: false },
  ],
  events: ['read-only-change'],
  apply(element, values) {
    element.model.updateNode('review', { data: { ...(element.model.getNode('review')?.data ?? {}), layer: 'Comments' } });
    const el = element as unknown as { readOnlyExceptions: { layers: string[] }; strictLock: boolean };
    el.readOnlyExceptions = { layers: ['Comments'] };
    el.strictLock = values.strictLock === true;
    element.readOnly = values.readOnly === true;
  },
});
