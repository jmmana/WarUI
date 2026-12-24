import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

interface Context {
  readonly value: unknown;
  readonly label: string;
  readonly previous?: unknown;
  commit(value: unknown): boolean;
  setTransactionLabel(label: string): void;
  beginGroup(label?: string): void;
  endGroup(): void;
}

const example: Example = {
  featureId: 'PROP-A08-F26',
  title: 'Undo and redo of custom editors',
  description:
    'Every accepted commit of any editor is one undo step. context.setTransactionLabel names it, context.beginGroup and endGroup make several commits one step, and war-history-change lists the steps. An editor that returns context.previous is updated in place.',
  expectedBehavior:
    'Each change appears in the history. With grouping on, one drag of the size slider is undone at once. Ctrl+Z and Ctrl+Y on a row walk through the steps.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'Undo and redo',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'depth',
      label: 'History depth',
      type: 'select',
      default: '10',
      options: ['10', '50', 'unlimited'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'group',
      label: 'One step for a drag',
      type: 'checkbox',
      default: true,
    },
    { name: 'labels', label: 'Own labels', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "const size = (context) => {\n  const input = context.previous ?? document.createElement('input');\n  input.type = 'range';\n  input.value = context.value;\n  input.onpointerdown = () => context.beginGroup('Resize');\n  input.oninput = () => context.commit(Number(input.value));\n  input.onpointerup = () => context.endGroup();\n  return input;\n};\ngrid.descriptors = { size: { type: 'number', editor: size } };\ngrid.value = { size: 40 };",
  ),
  async render(target, values) {
    const grouped = Boolean(values['group']);
    const named = Boolean(values['labels']);
    const document = target.ownerDocument;
    const size = (context: Context) => {
      const input =
        (context.previous as HTMLInputElement | undefined) ??
        document.createElement('input');
      input.type = 'range';
      input.setAttribute('aria-label', context.label);
      input.value = String(context.value);
      input.onpointerdown = () => grouped && context.beginGroup();
      input.oninput = () => {
        if (named) context.setTransactionLabel('Resize');
        context.commit(Number(input.value));
      };
      input.onpointerup = () => grouped && context.endGroup();
      return input;
    };
    const paint = (context: Context) => {
      const button =
        (context.previous as HTMLButtonElement | undefined) ??
        document.createElement('button');
      button.type = 'button';
      button.textContent = String(context.value);
      button.onclick = () => {
        if (named) context.setTransactionLabel('Change finish');
        context.commit(context.value === 'matte' ? 'glossy' : 'matte');
      };
      return button;
    };
    // A list the keyboard can reach and read item by item.
    const list = document.createElement('ol');
    list.tabIndex = 0;
    list.setAttribute('aria-label', 'History');
    const depth = String(values['depth']);
    const grid = await renderPropertyGrid(
      target,
      {
        history: {
          enabled: Boolean(values['enabled']),
          limit: depth === 'unlimited' ? Infinity : Number(depth),
        },
        descriptors: {
          size: { label: 'Size', type: 'number', editor: size },
          finish: { label: 'Finish', editor: paint },
          title: { label: 'Title' },
        },
        value: { size: 40, finish: 'matte', title: 'Box' },
      },
      {
        'war-history-change': (event) => {
          const { labels } = (event as CustomEvent<{ labels: string[] }>)
            .detail;
          list.replaceChildren(
            ...labels.map((one) =>
              Object.assign(document.createElement('li'), { textContent: one }),
            ),
          );
        },
      },
    );
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Redo', () => grid.redo());
    target.append(list);
  },
};

export default example;
