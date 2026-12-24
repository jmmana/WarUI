import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F10',
  title: 'Dirty state and its events',
  description:
    'isDirty, getDirtyPaths and two events drive a Save button outside the grid.',
  expectedBehavior:
    'The first edit enables Save and logs dirty true. Undoing every change by hand disables it and logs dirty false.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.addEventListener('war-dirty-change', ({ detail }) => (save.disabled = !detail.dirty));\ngrid.getDirtyPaths({ format: 'dot' });",
  ),
  async render(target) {
    let show: (text: string) => void = () => {};
    const save = target.ownerDocument.createElement('button');
    save.type = 'button';
    save.textContent = 'Save';
    save.disabled = true;
    const grid = await renderPropertyGrid(
      target,
      { value: { name: 'Report', size: { width: 100, height: 50 } } },
      {
        'war-dirty-change': (event) => {
          const { dirty } = (event as CustomEvent<{ dirty: boolean }>).detail;
          save.disabled = !dirty;
          show(`dirty: ${dirty}`);
        },
        'war-dirty-paths-change': (event) => {
          const { paths } = (event as CustomEvent<{ paths: string[] }>).detail;
          show(`paths: ${paths.join(', ')}`);
        },
      },
    );
    target.append(save);
    save.addEventListener('click', () => grid.acceptChanges());
    addButton(target, 'Log dirty paths', () =>
      show(JSON.stringify(grid.getDirtyPaths({ format: 'dot' }))),
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
