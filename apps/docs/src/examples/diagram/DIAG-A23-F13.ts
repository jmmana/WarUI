import { diagramShortcutHelp } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F13',
  title: 'Shortcut help',
  description: 'diagramShortcutHelp() lists bindings and can hide single-key shortcuts.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{ singleCharacter: 'on' as const }, { singleCharacter: 'off' as const }].map((o) => diagramShortcutHelp([{ command: 'undo', key: 'Mod+z' }, { command: 'help', key: '?' }], o)));
  },
});
