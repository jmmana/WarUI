import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F25',
  title: 'Saved or not',
  description:
    'markSavePoint() says the values are saved. isDirty then follows the place in the history, and war-dirty-change tells each flip.',
  expectedBehavior:
    'The badge says Saved. Edit: Unsaved changes. Undo: Saved again. After Save, undo past it shows unsaved changes and redo brings Saved back.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.markSavePoint();\ngrid.addEventListener('war-dirty-change', ({ detail }) => (saveButton.disabled = !detail.dirty));",
  ),
  async render(target) {
    const badge = target.ownerDocument.createElement('p');
    badge.setAttribute('role', 'status');
    badge.textContent = 'Saved ✓';
    const grid = await renderPropertyGrid(
      target,
      { value: { width: 100, title: 'Draft' } },
      {
        'war-dirty-change': (event) => {
          const { dirty } = (event as CustomEvent<{ dirty: boolean }>).detail;
          badge.textContent = dirty ? 'Unsaved changes' : 'Saved ✓';
        },
      },
    );
    target.prepend(badge);
    addButton(target, 'Edit', () =>
      grid.setValue('width', (grid.value as { width: number }).width + 10, {
        record: true,
      }),
    );
    addButton(target, 'Save', () => grid.markSavePoint());
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Redo', () => grid.redo());
  },
};

export default example;
