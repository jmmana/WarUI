import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F15',
  title: 'Decorated classes',
  description:
    'Fields carry their descriptors, with standard (TC39) or experimentalDecorators decorators, and without reflect-metadata. Give each field a label: it is what assistive technology reads.',
  expectedBehavior:
    'The grid shows the decorated fields; notes stays hidden and nickname appears only with inference. The panel shows the descriptors read from the class.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'flavour',
      label: 'Decorator flavour',
      type: 'select',
      default: 'standard',
      options: ['standard', 'legacy'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'infer',
      label: 'Include undecorated fields',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "import {\n  WarConstraints,\n  WarHidden,\n  WarProperty,\n} from '@warlockcode/warui/components/property-grid/decorators';\n\n// The same lines work with standard and with experimentalDecorators.\nclass Employee {\n  @WarProperty({ label: 'Full name', required: true }) name = 'Ana';\n  @WarProperty({ label: 'Salary' }) @WarConstraints({ min: 0 }) salary = 1200;\n  @WarHidden() notes = 'private';\n  nickname = 'An';\n}\ngrid.descriptorSource = 'decorators';\ngrid.value = new Employee();",
  ),
  async render(target, values) {
    // Applied by hand, as a compiler would: this file is built without them.
    const {
      getDecoratedDescriptors,
      WarCategory,
      WarConstraints,
      WarHidden,
      WarProperty,
    } = await import('@warlockcode/warui/components/property-grid/decorators');
    const legacy = values['flavour'] === 'legacy';
    class Employee {
      name = 'Ana';
      salary = 1200;
      notes = 'private';
      nickname = 'An';
    }
    const metadata = {};
    const known = (Symbol as { metadata?: symbol }).metadata!;
    if (!legacy) Object.defineProperty(Employee, known, { value: metadata });
    for (const [name, decorator] of [
      ['name', WarProperty({ label: 'Full name', required: true })],
      ['name', WarCategory('Identity')],
      ['salary', WarProperty({ label: 'Salary' })],
      ['salary', WarConstraints({ min: 0 })],
      ['notes', WarHidden()],
    ] as const)
      if (legacy) decorator(Employee.prototype, name);
      else decorator(undefined, { name, metadata });
    await renderPropertyGrid(target, {
      descriptorSource: 'decorators',
      inferDescriptors: Boolean(values['infer']),
      value: new Employee(),
    });
    addPanel(
      target,
      'Extracted descriptors',
    )(JSON.stringify(getDecoratedDescriptors(Employee), null, 1));
  },
};

export default example;
