import {
  createAccessibleGrid,
  createGrid,
  createGridNaming,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const naming = createGridNaming(root, { ariaLabelledBy: 'heading', ariaDescribedBy: 'hint' });`;

const rows = [
  { id: 'INV-1', total: 120 },
  { id: 'INV-2', total: 80 },
  { id: 'INV-3', total: 45 },
];

function build(doc: Document, label: string) {
  const grid = createGrid({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id', header: 'Invoice' },
      { id: 'total', field: 'total', header: 'Total' },
    ],
  });
  const holder = doc.createElement('div');
  const root = createAccessibleGrid(grid, { label }).render(holder);
  return { holder, root };
}

export default {
  featureId: 'GRID-A23-F02',
  title: 'Accessible name, description and caption',
  description:
    'Name a grid with aria-label, aria-labelledby or a caption, and describe it.',
  expectedBehavior:
    'The computed name panel updates live. Choosing none shows a warning badge.',
  controls: [
    {
      name: 'strategy',
      label: 'Naming strategy',
      type: 'select',
      default: 'caption',
      options: [
        { value: 'ariaLabel', label: 'ariaLabel' },
        { value: 'ariaLabelledBy', label: 'ariaLabelledBy' },
        { value: 'caption', label: 'caption' },
        { value: 'none', label: 'none' },
      ],
    },
    {
      name: 'text',
      label: 'Caption text',
      type: 'text',
      default: 'Open invoices',
    },
    {
      name: 'captionVisible',
      label: 'Caption visible',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      default: 'Invoices waiting for payment',
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createGridNaming',
      description: 'Applies name, description and caption to a grid root.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const strategy = String(values.strategy);
    const text = String(values.text);
    const description = String(values.description);

    const hint = doc.createElement('p');
    hint.id = 'open-hint';
    hint.textContent = description;
    const heading = doc.createElement('h3');
    heading.id = 'open-heading';
    heading.textContent = text;
    const first = build(doc, 'unused');
    target.append(hint);
    if (strategy === 'ariaLabelledBy') target.append(heading);
    target.append(first.holder);
    const naming = createGridNaming(first.root, {
      captionVisible: values.captionVisible === true,
      devWarnings: true,
      ...(strategy === 'caption' && { caption: text }),
      ...(strategy === 'ariaLabel' && { ariaLabel: text }),
      ...(strategy === 'ariaLabelledBy' && { ariaLabelledBy: 'open-heading' }),
      ...(description && { ariaDescribedBy: 'open-hint' }),
    });

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Computed accessible name');
    status.textContent = `Accessible name: ${naming.getAccessibleName() || '(none)'}`;
    target.append(status);
    if (naming.getStrategy() === 'none') {
      const badge = doc.createElement('p');
      badge.textContent = 'Warning: no accessible name';
      target.append(badge);
    }

    const paid = doc.createElement('h3');
    paid.id = 'paid-heading';
    paid.textContent = 'Paid invoices';
    const second = build(doc, 'unused');
    target.append(paid, second.holder);
    createGridNaming(second.root, {
      ariaLabelledBy: 'paid-heading',
      devWarnings: false,
    });
  },
} satisfies Example;
