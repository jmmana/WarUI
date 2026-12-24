import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F24',
  title: 'Undo while typing',
  description:
    'history.inEditorUndo says whose Ctrl+Z it is inside a text editor. An editor of your own can give its focused element hasLocalUndo().',
  expectedBehavior:
    'Change the name and leave it. Type in the description: with native-first, Ctrl+Z undoes the typing; once it matches what was there, the next one leaves the editor and the one after it undoes the name. Escape drops the typing and keeps the steps.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'inEditorUndo',
      label: 'history.inEditorUndo',
      type: 'select',
      default: 'native-first',
      options: [
        { value: 'native-first', label: 'native-first' },
        { value: 'grid-only', label: 'grid-only' },
        { value: 'native-only', label: 'native-only' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.history = { inEditorUndo: 'native-first' };\n// In an editor of your own, on the element that takes the focus:\nfield.hasLocalUndo = () => myEditor.canUndo();",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      toolbar: true,
      history: {
        inEditorUndo: values['inEditorUndo'] as
          'native-first' | 'grid-only' | 'native-only',
      },
      descriptors: { name: {}, description: { editor: 'multiline' } },
      value: { name: 'Fan', description: 'A quiet fan.' },
    });
  },
};

export default example;
