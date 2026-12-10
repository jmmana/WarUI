import { DIAGRAM_MOTION_CATEGORIES } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F03',
  title: 'Custom easing and per-category overrides',
  description: 'animation.categories overrides duration and easing for layout, expand, hover, highlight, viewport or flow; getResolvedAnimation(category) returns the result.',
  expectedBehavior:
    'Overriding one category changes only that category; the table shows the resolved duration and easing of all six. Inherit restores the global values.',
  controls: [
    { name: 'category', label: 'Category', type: 'select', default: 'hover', options: selectOptions([...DIAGRAM_MOTION_CATEGORIES]) },
    { name: 'override', label: 'Override', type: 'checkbox', default: true },
    { name: 'duration', label: 'Duration (ms)', type: 'number', default: 80, min: 0, max: 2000 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.animation = {
      duration: 300,
      categories: values.override ? { [String(values.category)]: { duration: Number(values.duration), easing: { bezier: [0.2, 0.8, 0.2, 1] } } } : {},
    };
    const out = addReadout(target);
    queueMicrotask(() => {
      out.textContent = DIAGRAM_MOTION_CATEGORIES.map((c) => {
        const r = el.extras.getResolvedAnimation(c);
        return `${c}: ${r.duration} ms, ${r.easing}`;
      }).join(' | ');
    });
  },
});
