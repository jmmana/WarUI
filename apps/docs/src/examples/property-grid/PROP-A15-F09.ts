import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F09',
  title: 'Show changed only',
  description:
    'modifiedFilter leaves the rows away from their default, the edited ones, or both, with their parents.',
  expectedBehavior:
    'Pick a mode: only matching rows stay. A row reset under the filter stays until you move on.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources("await grid.setModifiedFilter('any');"),
  async render(target) {
    // 60 properties: 7 away from their default.
    const keys = Array.from({ length: 60 }, (_, i) => `setting${i + 1}`);
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      modifiedFilter: 'off',
      showResetButton: 'always',
      value: Object.fromEntries(keys.map((key, i) => [key, i % 9 ? 0 : 1])),
      descriptors: Object.fromEntries(
        keys.map((key) => [key, { type: 'number', defaultValue: 0 }]),
      ),
    });
    const count = () => {
      const rows = grid.shadowRoot!.querySelectorAll('[part~="row"]');
      show(`${rows.length} rows shown`);
    };
    for (const name of ['war-filter-change', 'war-value-change'])
      grid.addEventListener(name, () => void grid.updateComplete.then(count));
    for (const mode of ['off', 'nonDefault', 'dirty', 'any'] as const)
      addButton(target, mode, () => grid.setModifiedFilter(mode));
    show = addPanel(target, 'Visible rows');
    count();
  },
};

export default example;
