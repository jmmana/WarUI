import { truncateBidi } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F12',
  title: 'Bidi-safe label truncation and ellipsis',
  description: 'truncateBidi cuts at grapheme boundaries (never inside an emoji or combining sequence) and isolates the result so the ellipsis stays at the logical end.',
  expectedBehavior: 'Shrinking the limit shortens each sample with an ellipsis; family emoji and accented letters are never split.',
  controls: [{ name: 'max', label: 'Max graphemes', type: 'number', default: 8, min: 1, max: 30 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 3);
    const samples = ['Customer onboarding flow', 'Crème brûlée à la façon', '👨‍👩‍👧 family plan 👨‍👩‍👧', 'تدفق تسجيل العملاء الجدد'];
    addTable(target, 'Truncated labels', ['Original', 'Truncated'], samples.map((s) => [s, truncateBidi(s, Number(values.max))]));
  },
});
