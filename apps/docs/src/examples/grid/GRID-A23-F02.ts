import {
  createGrid,
  createGridNaming,
  type GridNaming,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo, mountGridView } from './_demo/index.js';

const source = `const naming = createGridNaming(root, { ariaLabelledBy: 'heading', ariaDescribedBy: 'hint' });`;

const rows = [
  { id: 'INV-1', total: 120 },
  { id: 'INV-2', total: 80 },
  { id: 'INV-3', total: 45 },
];

function build() {
  return createGrid<(typeof rows)[number]>({
    batching: 'sync',
    rows,
    getRowId: (row) => row.id,
    defaultColDef: { sortable: true },
    columns: [
      { id: 'id', field: 'id', header: 'Invoice' },
      { id: 'total', field: 'total', header: 'Total' },
    ],
  });
}

export default {
  featureId: 'GRID-A23-F02',
  title: 'Accessible name, description and caption',
  description:
    'Name a grid with aria-label, aria-labelledby or a caption, and describe it.',
  expectedBehavior:
    'The computed name panel updates live. Choosing none shows a warning badge.',
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let strategy = 'caption';
    let text = 'Open invoices';
    let description = 'Invoices waiting for payment';
    let captionVisible = true;

    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Open invoices',
      height: 180,
      hideStatus: true,
    });
    const hint = doc.createElement('p');
    hint.id = 'open-hint';
    const heading = doc.createElement('h3');
    heading.id = 'open-heading';
    demo.view.element.before(hint, heading);

    const paid = doc.createElement('h3');
    paid.id = 'paid-heading';
    paid.textContent = 'Paid invoices';
    const secondHost = doc.createElement('div');
    demo.panel.before(paid, secondHost);
    const second = mountGridView(secondHost, build(), {
      label: 'Paid invoices',
      height: 180,
    });
    createGridNaming(second.gridElement, {
      ariaLabelledBy: 'paid-heading',
      devWarnings: false,
    });

    demo.select(
      'Naming strategy',
      [
        ['ariaLabel', 'ariaLabel'],
        ['ariaLabelledBy', 'ariaLabelledBy'],
        ['caption', 'caption'],
        ['none', 'none'],
      ],
      (value) => {
        strategy = value;
        apply();
      },
      strategy,
    );
    demo.input('Caption text', { value: text }, (value) => {
      text = value;
      apply();
    });
    demo.toggle('Caption visible', captionVisible, (on) => {
      captionVisible = on;
      apply();
    });
    demo.input('Description', { value: description }, (value) => {
      description = value;
      apply();
    });
    const status = demo.output(
      'Computed accessible name',
      '',
      'Accessible name',
    );
    const warnings = demo.box('Warnings');
    const badge = doc.createElement('span');
    badge.textContent = 'Warning: no accessible name';
    warnings.append(badge);

    let naming: GridNaming | undefined;
    function apply() {
      naming?.dispose();
      hint.textContent = description;
      heading.textContent = text;
      heading.hidden = strategy !== 'ariaLabelledBy';
      demo.view.gridElement.removeAttribute('aria-label');
      naming = createGridNaming(demo.view.gridElement, {
        captionVisible,
        devWarnings: true,
        ...(strategy === 'caption' && { caption: text }),
        ...(strategy === 'ariaLabel' && { ariaLabel: text }),
        ...(strategy === 'ariaLabelledBy' && {
          ariaLabelledBy: 'open-heading',
        }),
        ...(description && { ariaDescribedBy: 'open-hint' }),
      });
      status.value = `Accessible name: ${naming.getAccessibleName() || '(none)'}`;
      warnings.hidden = naming.getStrategy() !== 'none';
    }
    apply();
  },
} satisfies Example;
