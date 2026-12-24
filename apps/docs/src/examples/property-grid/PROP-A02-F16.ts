import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F16',
  title: 'Decorators and inheritance',
  description:
    'A subclass inherits the decorated fields of its base and changes them field by field; WarHidden hides one. Base fields come first unless order says otherwise.',
  expectedBehavior:
    'RoundedRectangle shows every field, with its own maximum of width. Without inheritMetadata only its own fields are left. The panel says which class declares each one.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'shape',
      label: 'Instance of',
      type: 'select',
      default: 'RoundedRectangle',
      options: ['Shape', 'Rectangle', 'RoundedRectangle'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'inherit',
      label: 'inheritMetadata',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "class Shape {\n  @WarProperty({ label: 'Width', constraints: { min: 1 } }) width = 10;\n}\nclass Rectangle extends Shape {\n  @WarProperty({ label: 'Height' }) height = 5;\n}\ngrid.inheritMetadata = true;\ngrid.value = new Rectangle();",
  ),
  async render(target, values) {
    const { getDecoratedDescriptors, WarProperty } =
      await import('@warlockcode/warui/components/property-grid/decorators');
    // Applied by hand, as a compiler would: this file is built without them.
    class Shape {
      width = 10;
      fill = 'solid';
    }
    WarProperty({ label: 'Width', constraints: { min: 1 } })(
      Shape.prototype,
      'width',
    );
    WarProperty({ label: 'Fill' })(Shape.prototype, 'fill');
    class Rectangle extends Shape {
      height = 5;
    }
    WarProperty({ label: 'Height' })(Rectangle.prototype, 'height');
    class RoundedRectangle extends Rectangle {
      radius = 2;
    }
    WarProperty({ constraints: { max: 50 } })(
      RoundedRectangle.prototype,
      'width',
    );
    WarProperty({ label: 'Radius' })(RoundedRectangle.prototype, 'radius');
    const classes = { Shape, Rectangle, RoundedRectangle };
    const inherit = Boolean(values['inherit']);
    const chosen = classes[values['shape'] as keyof typeof classes];
    await renderPropertyGrid(target, {
      inheritMetadata: inherit,
      descriptorSource: 'decorators',
      value: new chosen(),
    });
    const declared = Object.entries(classes).flatMap(([name, type]) =>
      getDecoratedDescriptors(type, { inheritMetadata: false }).map(
        ({ key }) => `${key}: ${name}`,
      ),
    );
    addPanel(target, 'Declared by')(declared.join('\n'));
  },
};

export default example;
