import {
  createGrid,
  gridExpressionAstChildren,
  isGridExpressionError,
  parseExpression,
  type GridApi,
  type GridExpressionAst,
  type GridExpressionColumnError,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `createGrid({
  rows,
  columns: [
    { id: 'price', field: 'price' },
    { id: 'qty', field: 'qty' },
    { id: 'stock', field: 'stock' },
    { id: 'total', header: 'Total', expression: 'price * qty' },
  ],
  expressionEngine: { allowedFunctions: ['IF', 'ROUND'], maxDepth: 32, maxLength: 200, maxSteps: 1000 },
  onExpressionError: ({ error }) => showError(error.message, error.start, error.end),
});`;

interface Order {
  id: string;
  item: string;
  price: number;
  qty: number;
  stock: number;
}

const orders: readonly Order[] = [
  { id: '1', item: 'Keyboard', price: 45, qty: 2, stock: 12 },
  { id: '2', item: 'Mouse', price: 19.5, qty: 3, stock: 4 },
  { id: '3', item: 'Monitor', price: 189, qty: 1, stock: 2 },
  { id: '4', item: 'USB cable', price: 4.25, qty: 10, stock: 0 },
];

const presets = [
  { label: 'price * qty', value: 'price * qty' },
  { label: 'IF(stock < 5, "low", "ok")', value: 'IF(stock < 5, "low", "ok")' },
  { label: 'ROUND(price * qty * 1.16, 2)', value: 'ROUND(price * qty * 1.16, 2)' },
  { label: 'Division by zero', value: 'price / stock' },
  {
    label: 'Escape: constructor.constructor("x")()',
    value: 'constructor.constructor("x")()',
  },
  { label: 'Escape: window', value: 'window' },
  { label: 'Deep nesting', value: `${'('.repeat(40)}price${')'.repeat(40)}` },
];

// Keeps the typed text when another control re-renders the example.
const editor = { preset: '', text: '' };

const nodeLabel = (node: GridExpressionAst): string => {
  switch (node.type) {
    case 'number':
    case 'boolean':
      return `${node.type} ${String(node.value)}`;
    case 'string':
      return `text "${node.value}"`;
    case 'null':
      return 'NULL';
    case 'field':
      return `field ${node.name}`;
    case 'call':
      return `call ${node.name}`;
    default:
      return `${node.type} ${node.op}`;
  }
};

function renderTree(doc: Document, ast: GridExpressionAst): HTMLElement {
  const tree = doc.createElement('ul');
  tree.setAttribute('role', 'tree');
  tree.setAttribute('aria-label', 'Expression syntax tree');
  const items: HTMLElement[] = [];
  const build = (
    node: GridExpressionAst,
    parent: HTMLElement,
    level: number,
    index: number,
    size: number,
  ) => {
    const item = doc.createElement('li');
    item.setAttribute('role', 'treeitem');
    item.setAttribute('aria-level', String(level));
    item.setAttribute('aria-posinset', String(index + 1));
    item.setAttribute('aria-setsize', String(size));
    item.tabIndex = items.length ? -1 : 0;
    const label = doc.createElement('span');
    label.textContent = nodeLabel(node);
    item.append(label);
    items.push(item);
    const children = gridExpressionAstChildren(node);
    if (children.length) {
      item.setAttribute('aria-expanded', 'true');
      const group = doc.createElement('ul');
      group.setAttribute('role', 'group');
      children.forEach((child, i) =>
        build(child, group, level + 1, i, children.length),
      );
      item.append(group);
    }
    parent.append(item);
  };
  build(ast, tree, 1, 0, 1);
  const visible = () =>
    items.filter((item) => {
      let up = item.parentElement?.closest('[role="treeitem"]');
      while (up) {
        if (up.getAttribute('aria-expanded') === 'false') return false;
        up = up.parentElement?.closest('[role="treeitem"]');
      }
      return true;
    });
  const focus = (item: HTMLElement | undefined) => {
    if (!item) return;
    for (const other of items) other.tabIndex = -1;
    item.tabIndex = 0;
    item.focus();
  };
  tree.addEventListener('keydown', (event) => {
    const current = (event.target as HTMLElement).closest<HTMLElement>(
      '[role="treeitem"]',
    );
    if (!current) return;
    const list = visible();
    const at = list.indexOf(current);
    const expanded = current.getAttribute('aria-expanded');
    let handled = true;
    if (event.key === 'ArrowDown') focus(list[at + 1]);
    else if (event.key === 'ArrowUp') focus(list[at - 1]);
    else if (event.key === 'Home') focus(list[0]);
    else if (event.key === 'End') focus(list[list.length - 1]);
    else if (event.key === 'ArrowRight') {
      if (expanded === 'false') current.setAttribute('aria-expanded', 'true');
      else if (expanded === 'true')
        focus(current.querySelector<HTMLElement>('[role="treeitem"]') ?? undefined);
    } else if (event.key === 'ArrowLeft') {
      if (expanded === 'true') current.setAttribute('aria-expanded', 'false');
      else
        focus(
          current.parentElement?.closest<HTMLElement>('[role="treeitem"]') ??
            undefined,
        );
    } else handled = false;
    if (handled) event.preventDefault();
  });
  return tree;
}

export default {
  featureId: 'GRID-A29-F13',
  title: 'Safe expression engine for computed columns',
  description:
    'Computed columns use a purpose-built parser and an interpreter with an allowlist of functions and limits on length, depth and steps. Nothing is evaluated with eval or Function.',
  expectedBehavior:
    'Valid expressions update the Total column live. Escape attempts such as constructor.constructor("x")() or window fail parsing with a clear, positioned error. Exceeding a limit names the limit that was hit.',
  controls: [
    {
      name: 'preset',
      label: 'Expression preset',
      type: 'select',
      default: presets[0]?.value ?? '',
      options: presets,
    },
    {
      name: 'allowed',
      label: 'Allowed functions (comma-separated)',
      type: 'text',
      default: 'IF, ROUND, SUM, MIN, MAX',
    },
    {
      name: 'maxDepth',
      label: 'maxDepth',
      type: 'number',
      default: 32,
      min: 1,
      max: 256,
    },
    {
      name: 'maxLength',
      label: 'maxLength',
      type: 'number',
      default: 200,
      min: 1,
      max: 2000,
    },
    {
      name: 'maxSteps',
      label: 'maxSteps',
      type: 'number',
      default: 1000,
      min: 1,
      max: 100000,
    },
    { name: 'ast', label: 'Show AST viewer', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columns[].expression',
      type: 'string',
      description: 'Expression over other column ids, such as price * qty.',
    },
    {
      kind: 'Property',
      name: 'expressionEngine.allowedFunctions',
      type: 'string[]',
      description: 'Functions expressions may call. Defaults to every built-in.',
    },
    {
      kind: 'Property',
      name: 'expressionEngine.maxDepth',
      type: 'number',
      description: 'Maximum nesting depth. Default 32, hard cap 256.',
    },
    {
      kind: 'Property',
      name: 'expressionEngine.maxLength',
      type: 'number',
      description: 'Maximum expression length. Default 1000.',
    },
    {
      kind: 'Property',
      name: 'expressionEngine.maxSteps',
      type: 'number',
      description: 'Interpreter steps per evaluation; over budget the cell shows #STEPS!.',
    },
    {
      kind: 'Event',
      name: 'onExpressionError',
      type: '(error: GridExpressionColumnError) => void',
      description: 'Parse, cycle and step-limit errors with code, message and position.',
    },
    {
      kind: 'Method',
      name: 'parseExpression',
      type: '(text, { fields, ...engine }) => GridExpressionParseResult',
      description: 'Parses against declared fields and returns the AST or a positioned error.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const preset = String(values.preset);
    if (editor.preset !== preset) {
      editor.preset = preset;
      editor.text = preset;
    }
    const label = doc.createElement('label');
    label.textContent = 'Total expression ';
    const input = doc.createElement('input');
    input.type = 'text';
    input.size = 48;
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.value = editor.text;
    label.append(input);
    const error = doc.createElement('p');
    error.id = 'war-grid-expression-error';
    error.setAttribute('role', 'alert');
    const table = doc.createElement('table');
    const caption = doc.createElement('caption');
    caption.textContent = 'Orders';
    const head = doc.createElement('thead');
    const headRow = doc.createElement('tr');
    for (const name of ['Item', 'Price', 'Qty', 'Stock', 'Total']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = name;
      headRow.append(th);
    }
    head.append(headRow);
    const body = doc.createElement('tbody');
    table.append(caption, head, body);
    const astRegion = doc.createElement('section');
    astRegion.setAttribute('aria-label', 'AST viewer');

    const allowed = String(values.allowed)
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
    const engine = {
      allowedFunctions: allowed,
      maxDepth: Number(values.maxDepth),
      maxLength: Number(values.maxLength),
      maxSteps: Number(values.maxSteps),
    };

    const showError = (message: string) => {
      error.textContent = message;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    };
    const update = () => {
      editor.text = input.value;
      error.textContent = '';
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      body.replaceChildren();
      astRegion.replaceChildren();
      const problems: GridExpressionColumnError[] = [];
      let grid: GridApi<Order>;
      try {
        grid = createGrid<Order>({
          batching: 'sync',
          accessibleName: 'Orders with a computed total',
          rows: orders,
          getRowId: (row) => row.id,
          columns: [
            { id: 'item', field: 'item' },
            { id: 'price', field: 'price' },
            { id: 'qty', field: 'qty' },
            { id: 'stock', field: 'stock' },
            { id: 'total', header: 'Total', expression: input.value },
          ],
          expressionEngine: engine,
          onExpressionError: (problem) => problems.push(problem),
        });
      } catch (thrown) {
        showError(thrown instanceof Error ? thrown.message : 'Invalid options');
        return;
      }
      const problem = problems[0];
      if (problem) {
        const { error: e } = problem;
        const limit = e.limit ? ` Limit hit: ${e.limit}.` : '';
        showError(
          `${e.message} (line ${e.line}, column ${e.column}).${limit}`,
        );
        input.setSelectionRange(e.start, Math.max(e.end, e.start + 1));
      }
      for (const row of orders) {
        const tr = doc.createElement('tr');
        const total = grid.getCellValue(row, 'total');
        for (const value of [row.item, row.price, row.qty, row.stock, total]) {
          const td = doc.createElement('td');
          td.textContent =
            value === null || value === undefined ? '' : String(value);
          if (isGridExpressionError(value)) td.title = value.message;
          tr.append(td);
        }
        body.append(tr);
      }
      grid.dispose();
      if (values.ast && !problem) {
        const parsed = parseExpression(input.value, {
          fields: ['item', 'price', 'qty', 'stock'],
          ...engine,
        });
        if (parsed.ok) astRegion.append(renderTree(doc, parsed.expression.ast));
      }
    };
    input.addEventListener('input', update);
    host.append(label, error, table, astRegion);
    update();
  },
} satisfies Example;
