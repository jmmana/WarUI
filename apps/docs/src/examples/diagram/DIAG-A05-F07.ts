import { wrapDiagramLabel } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F07',
  title: 'Text wrapping modes',
  description: 'Labels wrap by word, by character or not at all inside the node width; over-long words are broken and hard newlines are kept.',
  expectedBehavior: 'The wrapped lines update with the width and mode; none keeps one line per paragraph.',
  controls: [
    { name: 'mode', label: 'Mode', type: 'select', default: 'word', options: selectOptions(['word', 'char', 'none']) },
    { name: 'width', label: 'Max width (px)', type: 'number', default: 120, min: 20, max: 400 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    const lines = wrapDiagramLabel('Approve the purchase order before Friday', { maxWidth: Number(values.width), mode: String(values.mode) as 'word' | 'char' | 'none' });
    addTable(target, 'Wrapped lines', ['Line', 'Text'], lines.map((l, i) => [String(i + 1), l]));
  },
});
