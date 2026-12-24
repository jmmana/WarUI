import '@warlockcode/warui/locales/es';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F13',
  title: 'History panel and entry labels',
  description:
    'history.showPanel lists the steps, the newest first, with those to redo dimmed. getHistory() returns the same as frozen data; history.labelFormatter names them.',
  expectedBehavior:
    'Edit both properties and undo once: the newest entry is dimmed and the current one is marked. The formatter shows old and new values.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'panel',
      label: 'history.showPanel',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'format',
      label: 'history.labelFormatter',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en',
      options: [
        { value: 'en', label: 'en' },
        { value: 'es', label: 'es' },
      ],
    },
  ],
  sources: propertyGridSources(
    "import '@warlockcode/warui/locales/es';\n" +
      'grid.history = {\n  showPanel: true,\n  labelFormatter: ({ changes: [c] }) => `${c.path}: ${c.oldValue} > ${c.newValue}`,\n};',
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      locale: String(values['locale']),
      history: {
        showPanel: Boolean(values['panel']),
        ...(values['format'] && {
          labelFormatter: ({ changes: [change] }) =>
            `${change!.path.join('.')}: ${String(change!.oldValue)} -> ${String(change!.newValue)}`,
        }),
      },
      descriptors: { width: { label: 'Width' }, title: { label: 'Title' } },
      value: { width: 120, title: 'Draft' },
    });
    addButton(target, 'Make 3 edits', async () => {
      await grid.setValue('width', 200, { record: true });
      await grid.setValue('title', 'Final', { record: true });
      await grid.setValue('width', 240, { record: true });
    });
    addButton(target, 'Undo', () => grid.undo());
  },
};

export default example;
