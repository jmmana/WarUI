import {
  evaluateFilterLeaf,
  filterOperators,
  operatorArity,
  validateFilterLeaf,
  type FilterFieldSpec,
  type FilterLeaf,
  type FilterOp,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Product {
  name: string;
  price: number;
  released: string;
  category: string;
}

const products: Product[] = [
  { name: 'Pen', price: 4.5, released: '2022-05-01', category: 'stationery' },
  { name: 'Lamp', price: 24.99, released: '2023-02-10', category: 'home' },
  { name: 'Desk', price: 199, released: '2021-11-20', category: 'home' },
  { name: 'Chair', price: 89.5, released: '2023-06-15', category: 'home' },
  {
    name: 'Notebook',
    price: 3.25,
    released: '2023-01-01',
    category: 'stationery',
  },
  { name: 'Monitor', price: 219.99, released: '2022-12-31', category: 'tech' },
];

const labels = {
  name: 'Name',
  price: 'Price',
  released: 'Release date',
  category: 'Category',
} as const;
type FieldId = keyof typeof labels;
const ids = Object.keys(labels) as FieldId[];
const fields: Record<FieldId, FilterFieldSpec> = {
  name: { type: 'string' },
  price: { type: 'number' },
  released: { type: 'date' },
  category: { type: 'enum', options: ['stationery', 'home', 'tech'] },
};

const source = `const fields = { price: { type: 'number' }, released: { type: 'date' } };
const result = validateFilterLeaf({ field: 'price', op: 'gt', value: '19.99' }, fields);
// result.leaf is { field: 'price', op: 'gt', value: 19.99 }
validateFilterLeaf({ field: 'price', op: 'between', value: [20, 100] }, fields);
rows.filter((row) => evaluateFilterLeaf(result.leaf, row.price, 'number'));`;

export default {
  featureId: 'GRID-A05-F03',
  title: 'Typed comparison filter nodes',
  description:
    'Leaf filter nodes carry native typed values such as numbers and ISO dates instead of display strings.',
  expectedBehavior:
    'Applying a filter produces a leaf node whose value is the native typed literal. Choosing between shows two editors and produces a two-element tuple. isNull hides the value editor.',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'FilterLeaf',
      description: 'A leaf node with field, op and a typed value.',
    },
    {
      kind: 'Function',
      name: 'validateFilterLeaf',
      description:
        'Validates, coerces and canonicalizes a leaf against field types.',
    },
    {
      kind: 'Function',
      name: 'evaluateFilterLeaf',
      description: 'Tests a cell value against a leaf.',
    },
    {
      kind: 'Constant',
      name: 'filterOperators',
      description: 'Operators available for each field type.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const fieldSelect = doc.createElement('select');
    fieldSelect.setAttribute('aria-label', 'Field');
    for (const id of ids) fieldSelect.add(new Option(labels[id], id));
    const opSelect = doc.createElement('select');
    const editors = doc.createElement('span');
    const apply = doc.createElement('button');
    apply.type = 'button';
    apply.textContent = 'Apply filter';
    const raw = doc.createElement('input');
    raw.type = 'checkbox';
    const rawLabel = doc.createElement('label');
    rawLabel.append(raw, ' Show raw leaf node');
    const error = doc.createElement('p');
    error.id = 'a05f03-error';
    error.setAttribute('role', 'alert');
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Filter result');
    const region = doc.createElement('div');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Raw leaf node');
    region.hidden = true;
    const pre = doc.createElement('pre');
    region.append(pre);
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Products');

    let inputs: (HTMLInputElement | HTMLSelectElement)[] = [];
    const current = () => fieldSelect.value as FieldId;
    const op = () => opSelect.value as FilterOp;

    const editor = (suffix: string, many: boolean) => {
      const spec = fields[current()];
      let el: HTMLInputElement | HTMLSelectElement;
      if (spec.type === 'enum' && !many) {
        el = doc.createElement('select');
        for (const o of spec.options ?? []) el.add(new Option(o, o));
      } else {
        el = doc.createElement('input');
        el.type = many
          ? 'text'
          : spec.type === 'number'
            ? 'number'
            : spec.type === 'date'
              ? 'date'
              : 'text';
        if (el.type === 'number') el.step = 'any';
      }
      el.setAttribute('aria-label', `${labels[current()]} ${suffix}`);
      return el;
    };
    const buildEditors = () => {
      const arity = operatorArity[op()];
      inputs =
        arity === 'none'
          ? []
          : arity === 'two'
            ? [editor('lower value', false), editor('upper value', false)]
            : arity === 'many'
              ? [editor('values (comma separated)', true)]
              : [editor('value', false)];
      editors.replaceChildren(...inputs);
    };
    const buildOps = () => {
      const type = fields[current()].type;
      opSelect.setAttribute('aria-label', `${labels[current()]} operator`);
      opSelect.replaceChildren(
        ...filterOperators[type].map((o) => new Option(o, o)),
      );
      buildEditors();
    };
    const render = (leaf: FilterLeaf | undefined) => {
      const rows = leaf
        ? products.filter((p) =>
            evaluateFilterLeaf(
              leaf,
              p[leaf.field as FieldId],
              fields[leaf.field as FieldId].type,
            ),
          )
        : products;
      const head = doc.createElement('tr');
      for (const id of ids) {
        const th = doc.createElement('th');
        th.textContent = labels[id];
        head.append(th);
      }
      table.replaceChildren(
        head,
        ...rows.map((p) => {
          const tr = doc.createElement('tr');
          for (const id of ids) {
            const td = doc.createElement('td');
            td.textContent = String(p[id]);
            tr.append(td);
          }
          return tr;
        }),
      );
      status.value = `${rows.length} of ${products.length} rows`;
      pre.textContent = leaf ? JSON.stringify(leaf, null, 2) : '';
    };
    apply.addEventListener('click', () => {
      const arity = operatorArity[op()];
      const values = inputs.map((i) => i.value);
      const value =
        arity === 'none'
          ? undefined
          : arity === 'two'
            ? values
            : arity === 'many'
              ? (values[0] ?? '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : values[0];
      const result = validateFilterLeaf(
        { field: current(), op: op(), ...(value !== undefined && { value }) },
        fields,
      );
      for (const i of inputs) {
        if (result.valid) {
          i.removeAttribute('aria-invalid');
          i.removeAttribute('aria-errormessage');
        } else {
          i.setAttribute('aria-invalid', 'true');
          i.setAttribute('aria-errormessage', error.id);
        }
      }
      if (!result.valid || !result.leaf) {
        error.textContent = result.errors
          .map((e) => `${e.path}: ${e.message}`)
          .join('; ');
        return;
      }
      error.textContent = '';
      render(result.leaf);
    });
    fieldSelect.addEventListener('change', () => {
      error.textContent = '';
      buildOps();
    });
    opSelect.addEventListener('change', () => {
      error.textContent = '';
      buildEditors();
    });
    raw.addEventListener('change', () => {
      region.hidden = !raw.checked;
    });
    target.append(
      fieldSelect,
      opSelect,
      editors,
      apply,
      rawLabel,
      error,
      status,
      table,
      region,
    );
    buildOps();
    render(undefined);
  },
} satisfies Example;
