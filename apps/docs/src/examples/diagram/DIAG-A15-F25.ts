import { DiagramFormatRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F25',
  title: 'File open helpers',
  description: 'DiagramFormatRegistry.detect() recognizes files by extension, MIME type or content.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramFormatRegistry(); r.register({ id: 'graphml', mimes: [], extensions: ['graphml'], sniff: (t) => t.includes('<graphml') }); return [r.detect({ name: 'a.graphml' }), r.detect({ text: '<graphml/>' }), r.detect({ name: 'a.zip' })]; })());
  },
});
