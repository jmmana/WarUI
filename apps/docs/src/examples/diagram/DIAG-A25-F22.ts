import { diagramContrastRatio, gradeContrast } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F22',
  title: 'Theme builder contrast checker',
  description: 'The checker computes the WCAG contrast of the live text and node colours of this diagram and grades them.',
  expectedBehavior: 'The table shows the ratio and the grade (AAA, AA, AA-large or fail) for the current theme; switching theme updates it.',
  controls: [{ name: 'theme', label: 'Theme', type: 'select', default: 'light', options: selectOptions(['light', 'dark']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.setAttribute('theme', String(values.theme));
    setTimeout(() => {
      const ratio = diagramContrastRatio(getComputedStyle(el).color, el.getToken('color-surface'));
      addTable(target, 'Contrast', ['Pair', 'Ratio', 'Grade'], [['text on surface', ratio ? ratio.toFixed(2) : 'n/a', ratio ? gradeContrast(ratio) : 'unknown']]);
    }, 50);
  },
});
