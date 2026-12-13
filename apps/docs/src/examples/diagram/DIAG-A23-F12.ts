import { DiagramAnnouncer } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F12',
  title: 'Live-region announcer',
  description: 'DiagramAnnouncer keeps polite and assertive messages with templates and debounce.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const a = new DiagramAnnouncer({ templates: { moved: 'Moved {name}', error: 'Error: {name}' } }); a.say('moved', { name: 'Alpha' }); a.say('error', { name: 'Gamma' }, { assertive: true }); return { polite: a.polite, assertive: a.assertive }; })());
  },
});
