import { diagramRunExport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F18',
  title: 'Export lifecycle',
  description: 'diagramRunExport() reports progress, supports cancel and after events.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const log: string[] = []; const r = await diagramRunExport(({ progress }) => { progress(0.5); return Promise.resolve('done'); }, { onProgress: (p) => log.push(`progress ${p}`), afterExport: (x) => log.push(`ok ${x.ok}`) }); return { r, log }; })());
    })();
  },
});
