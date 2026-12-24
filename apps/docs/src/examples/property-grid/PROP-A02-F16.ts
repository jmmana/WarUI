import type { WarPropertyEditor } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

/** A text box with the declaring class beside it, hidden from readers. */
function createBadgeEditor(origin: string): WarPropertyEditor {
  return ({ value, label, readOnly, previous, commit }) => {
    let box = previous as HTMLElement | undefined;
    if (!box) {
      box = document.createElement('span');
      box.style.cssText = 'display:flex;gap:0.5em;min-width:0';
      const badge = document.createElement('small');
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = origin;
      const field = document.createElement('input');
      field.style.cssText = 'flex:1;min-width:0';
      box.append(field, badge);
    }
    const input = box.querySelector('input')!;
    input.type = typeof value === 'number' ? 'number' : 'text';
    input.setAttribute('aria-label', label);
    input.readOnly = readOnly;
    input.value = String(value);
    input.onchange = () =>
      commit(typeof value === 'number' ? Number(input.value) : input.value);
    return box;
  };
}

const example: Example = {
  featureId: 'PROP-A02-F16',
  title: 'Decorators and inheritance',
  description:
    'A subclass inherits the decorated fields of its base and changes them field by field; WarHidden hides one. Base fields come first unless order says otherwise.',
  expectedBehavior:
    'RoundedRectangle shows every field, with its own maximum of width. Without inheritMetadata only its own fields are left. The help panel and, when asked, a badge say which class declares each one.',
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
    { name: 'badges', label: 'Show origin badges', type: 'checkbox' },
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
    // The classes this instance is made of, base first.
    const chain = Object.entries(classes).filter(
      ([, type]) => chosen === type || chosen.prototype instanceof type,
    );
    const origins: Record<string, string[]> = {};
    for (const [name, type] of chain)
      for (const { key } of getDecoratedDescriptors(type, {
        inheritMetadata: false,
      }))
        (origins[key!] ??= []).push(name);
    const descriptorOverrides = Object.fromEntries(
      Object.entries(origins).map(([key, [first, ...rest]]) => {
        const description = rest.length
          ? `Declared by ${first}, changed by ${rest.join(', ')}`
          : `Declared by ${first}`;
        const badge = values['badges']
          ? { editor: createBadgeEditor(first!) }
          : {};
        return [key, { description, ...badge }];
      }),
    );
    await renderPropertyGrid(target, {
      inheritMetadata: inherit,
      descriptorSource: 'decorators',
      descriptorOverrides,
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
