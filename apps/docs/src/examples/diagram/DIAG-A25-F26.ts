import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F26',
  title: 'Multiple diagrams with independent themes',
  description: 'Each diagram keeps its own theme and tokens; changing one never affects the other.',
  expectedBehavior: 'Two diagrams side by side: the second one is dark while the first follows the selected theme.',
  controls: [
    { name: 'theme', label: 'First diagram theme', type: 'select', default: 'light', options: [{ value: 'light', label: 'light' }, { value: 'dark', label: 'dark' }] },
  ],
  setup(element, values, target) {
    const first = element as unknown as { theme: string; model: unknown };
    first.theme = String(values.theme);
    const second = element.cloneNode(false) as HTMLElement & { theme: string; model: unknown };
    second.model = first.model;
    second.theme = values.theme === 'dark' ? 'light' : 'dark';
    second.setAttribute('label', 'Second diagram');
    target.append(second);
  },
});
