import { firstStrongDirection } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F11',
  title: 'Bidirectional text in node labels',
  description: 'Each node label gets its own first-strong direction, so Arabic or Hebrew labels read right to left inside a left-to-right diagram.',
  expectedBehavior: 'The table shows the detected direction per label; mixed labels with numbers and Latin names keep a correct visual order.',
  controls: [{ name: 'label', label: 'Label', type: 'text', default: 'שלום 123 Warlock' }],
  setup(element, values, target) {
    const el = lab(element);
    const labels = [String(values.label), 'Order #42', 'مرحبا بالعالم'];
    el.setData(labels.map((text, i) => ({ id: 'n' + i, text, x: 40 + i * 190, y: 60, width: 170, height: 56 })), []);
    addTable(target, 'Detected direction', ['Label', 'dir'], labels.map((l) => [l, firstStrongDirection(l) ?? 'neutral']));
  },
});
