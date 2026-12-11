import { diagramAtom, diagramEventName } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F08',
  title: 'Svelte binding',
  description: 'diagramEventName() gives the Svelte event name; the atom backs bind:nodes.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const nodes = diagramAtom([{ id: 'a' }]); const seen: number[] = []; nodes.subscribe((n) => seen.push(n.length)); nodes.update((n) => [...n, { id: 'b' }]); return { event: diagramEventName('nodeSelect', 'svelte'), seen }; })());
  },
});
