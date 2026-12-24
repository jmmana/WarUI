import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F06',
  title: 'Nested objects and deep paths',
  description:
    'Nested objects open as groups, and getProperty, setProperty, focusProperty and expandToPath take a path.',
  expectedBehavior:
    'Focus path opens the parents and focuses the row. Set value changes only that leaf. A missing parent is refused.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'syntax',
      label: 'pathSyntax',
      type: 'select',
      default: 'dot',
      options: [
        { value: 'dot', label: 'dot' },
        { value: 'jsonPointer', label: 'jsonPointer' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.pathSyntax = 'dot';\nawait grid.setProperty('style.border.width', 4);\nawait grid.focusProperty('style.border.width');",
  ),
  async render(target, values) {
    const pointer = values['syntax'] === 'jsonPointer';
    let show = (_: string) => {};
    const grid = await renderPropertyGrid(target, {
      pathSyntax: pointer ? 'jsonPointer' : 'dot',
      value: {
        title: 'Card',
        style: { border: { width: 1, style: 'solid' }, radius: 4 },
      },
      onPropertyChange: ({ path, next }) =>
        show(`${JSON.stringify(path)} = ${JSON.stringify(next)}`),
    });
    const input = target.ownerDocument.createElement('input');
    input.setAttribute('aria-label', 'Path');
    input.value = pointer ? '/style/border/width' : 'style.border.width';
    target.append(input);
    addButton(target, 'Focus path', () => grid.focusProperty(input.value));
    addButton(target, 'Set value 8 at path', async () => {
      try {
        await grid.setProperty(input.value, 8);
      } catch (error) {
        show(String(error));
      }
    });
    show = addPanel(target, 'Result');
  },
};

export default example;
