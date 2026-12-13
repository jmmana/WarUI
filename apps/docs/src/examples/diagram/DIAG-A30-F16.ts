import { DiagramPluginHost } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F16',
  title: 'Plugins',
  description: 'DiagramPluginHost handles order, dependencies, conflicts and disposal.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const h = new DiagramPluginHost({ base: { name: 'base', provides: { shapes: ['box'] } }, ext: { name: 'ext', requires: ['base'] }, clash: { name: 'clash', provides: { shapes: ['box'] } } }); return { ext: h.enable('ext'), clash: h.enable('clash'), active: h.active, disableBase: h.disable('base') }; })());
  },
});
