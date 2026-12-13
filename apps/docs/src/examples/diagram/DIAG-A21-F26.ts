import { diagramBenchmark } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F26',
  title: 'Benchmark scenarios',
  description: 'diagramBenchmark() runs scenarios and reports medians.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => diagramBenchmark({ 'initial render': () => { /* scenario body */ }, pan: () => { /* scenario body */ } }, () => performance.now(), 3))());
    })();
  },
});
