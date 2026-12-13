import { diagramThreads } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F19',
  title: 'Replies and resolve',
  description: 'Replies, edits of own comments and resolve states.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let t = diagramThreads.add([], { element: 'n1' }, 'ana', 'Question'); t = diagramThreads.reply(t, 't1', 'bo', 'Answer'); t = diagramThreads.resolve(t, 't1', true); return { visible: diagramThreads.visible(t, false).length, all: diagramThreads.visible(t, true).length }; })());
  },
});
