import { parsePageJump } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  parsePageJump,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
};
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.pagination = { paginationPageSize: 20 };
target.append(warGrid, panel);
const box = addInput(
  'Go to page',
  { type: 'text', inputmode: 'numeric' },
  () => {},
);
const result = addOutput('Jump result', 'Type a page number');
addButton('Go', () => {
  const index = parsePageJump(box.value, warGrid.paginationApi!.getPageCount());
  if (index === undefined) result.textContent = 'Enter a whole number';
  else {
    warGrid.paginationApi!.goToPage(index);
    result.textContent = \`Page \${index + 1}\`;
    warGrid.refresh();
  }
});
`;

export default {
  featureId: 'GRID-A19-F03',
  title: 'Page jump input',
  description:
    'Provides a numeric input in the pager so users can go directly to a page number. The input validates the value and clamps it to the valid range, so large datasets can be navigated without many repeated clicks.',
  expectedBehavior:
    'Typing a page number and pressing Go shows that page; large numbers clamp to the last page and text is refused.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'parsePageJump',
      description: 'Clamped zero-based index, or undefined for invalid text.',
    },
    { kind: 'Method', name: 'goToPage', description: 'Shows a page.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 20 },
    });
    const box = demo.input(
      'Go to page',
      { type: 'text', inputmode: 'numeric' },
      () => {},
    );
    const result = demo.output('Jump result', 'Type a page number');
    demo.button('Go', () => {
      const index = parsePageJump(box.value, pager.getPageCount());
      if (index === undefined) result.textContent = 'Enter a whole number';
      else {
        pager.goToPage(index);
        result.textContent = `Page ${index + 1}`;
        update();
      }
    });
  },
} satisfies Example;
