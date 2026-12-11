import { diagramRestoreFocus } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F25',
  title: 'Focus restoration',
  description: 'diagramRestoreFocus() decides where focus goes after delete, undo and remote changes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramRestoreFocus({ kind: 'delete', order: ['a', 'b', 'c'], focus: 'b', removed: 'b' }), diagramRestoreFocus({ kind: 'undo', order: [], focus: null, restored: ['x'] }), diagramRestoreFocus({ kind: 'remote', order: ['a'], focus: 'gone' })]);
  },
});
