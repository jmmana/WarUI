import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

interface Unit {
  readonly unit: string;
}

const example: Example = {
  featureId: 'PROP-A02-F24',
  title: 'Metadata of your own',
  description:
    'descriptor.meta carries units, icons or permission tags to editors, predicates and war-value-change; the grid never reads it. Type it with WarPropertyDescriptor<Meta>. Several sources merge it deeply unless metaMergeStrategy is override. A renderer or editor that shows a unit has to put it in the accessible name or value too, as in Width (mm).',
  expectedBehavior:
    'Each value shows its unit. Inches change what is shown, not what is stored.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'units',
      label: 'Display units',
      type: 'select',
      default: 'mm',
      options: ['mm', 'in'].map((value) => ({ label: value, value })),
    },
  ],
  sources: propertyGridSources(
    "const editor = ({ value, meta, label, commit }) => {\n  const input = document.createElement('input');\n  input.setAttribute('aria-label', `${label} (${meta.unit})`);\n  input.value = value;\n  input.onchange = () => commit(Number(input.value));\n  return input;\n};\ngrid.descriptors = { width: { meta: { unit: 'mm' }, editor } };\ngrid.value = { width: 254 };",
  ),
  async render(target, values) {
    const inches = values['units'] === 'in';
    const size = inches ? 25.4 : 1;
    const editor = (context: {
      value: unknown;
      meta?: Readonly<Record<string, unknown>>;
      label: string;
      commit: (value: unknown) => boolean;
    }) => {
      const box = target.ownerDocument.createElement('label');
      const input = target.ownerDocument.createElement('input');
      const unit = inches ? 'in' : (context.meta as unknown as Unit).unit;
      input.type = 'number';
      input.size = 6;
      input.setAttribute('aria-label', `${context.label} (${unit})`);
      input.value = String(Number(context.value) / size);
      input.onchange = () => context.commit(Number(input.value) * size);
      box.append(input, ` ${unit}`);
      return box;
    };
    const meta = { unit: 'mm' };
    let show: (text: string) => void = () => undefined;
    await renderPropertyGrid(
      target,
      {
        descriptors: {
          width: { label: 'Width', meta, editor },
          height: { label: 'Height', meta, editor },
        },
        value: { width: 254, height: 127 },
      },
      {
        'war-value-change': (event) => {
          const { detail } = event as CustomEvent<{
            key: string;
            newValue: unknown;
            meta: Unit;
          }>;
          show(`${detail.key}: ${String(detail.newValue)} ${detail.meta.unit}`);
        },
      },
    );
    show = addPanel(target, 'Stored value', true);
  },
};

export default example;
