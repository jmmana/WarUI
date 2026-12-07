import {
  createGrid,
  evaluateFilterNode,
  normalizeFilter,
  validateFilterNode,
  type FilterFieldSpec,
  type FilterLeaf,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

type B =
  | { kind: 'leaf'; label: string; leaf: FilterLeaf }
  | { kind: 'and' | 'or'; children: B[] }
  | { kind: 'not'; child: B };

interface Ticket {
  id: number;
  priority: string;
  overdue: boolean;
  assignee: string;
}

const tickets: Ticket[] = [
  { id: 1, priority: 'high', overdue: false, assignee: 'ana' },
  { id: 2, priority: 'low', overdue: true, assignee: 'bot' },
  { id: 3, priority: 'high', overdue: true, assignee: 'bot' },
  { id: 4, priority: 'medium', overdue: false, assignee: 'ben' },
  { id: 5, priority: 'low', overdue: false, assignee: 'ana' },
  { id: 6, priority: 'medium', overdue: true, assignee: 'ben' },
];

const fields: Record<string, FilterFieldSpec> = {
  priority: { type: 'enum', options: ['high', 'medium', 'low'] },
  overdue: { type: 'boolean' },
  assignee: { type: 'string' },
};

const conditions: Record<string, FilterLeaf> = {
  'Priority is high': { field: 'priority', op: 'eq', value: 'high' },
  'Is overdue': { field: 'overdue', op: 'eq', value: true },
  'Assigned to bot': { field: 'assignee', op: 'eq', value: 'bot' },
};

const MAX_DEPTH = 4;

const source = `const tree = and(
  or({ field: 'priority', op: 'eq', value: 'high' }, { field: 'overdue', op: 'eq', value: true }),
  not({ field: 'assignee', op: 'eq', value: 'bot' }),
);
const checked = validateFilterNode(tree, fields, { maxFilterDepth: 4 });
const ast = normalizeFilter(checked.node); // undefined means no filter
const rows = tickets.filter((t) => !ast || evaluateFilterNode(ast, (f) => t[f], fields));`;

export default {
  featureId: 'GRID-A05-F04',
  title: 'Logical filter composition (and / or / not)',
  description:
    'Group nodes combine filter leaves with and, or and not to any permitted depth, edited by a visual builder.',
  expectedBehavior:
    'The builder tree mirrors the AST. Grid rows update after each structural change. A NOT node accepts exactly one child.',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'FilterGroup',
      description: 'An and, or or not node.',
    },
    {
      kind: 'Function',
      name: 'and / or / not',
      description: 'Build group nodes.',
    },
    {
      kind: 'Function',
      name: 'normalizeFilter',
      description: 'Collapses single-child groups and drops empty ones.',
    },
    {
      kind: 'Option',
      name: 'maxFilterDepth',
      description: 'Largest group nesting depth. Defaults to 8.',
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
    let root: B = { kind: 'and', children: [] };
    let selected: B = root;
    let showJson = false;
    let undo: B | undefined;
    const owners = new Map<Element, B>();

    const toNode = (b: B): ReturnType<typeof normalizeFilter> & object => {
      if (b.kind === 'leaf') return b.leaf;
      if (b.kind === 'not') return { type: 'not', child: toNode(b.child) };
      return { type: b.kind, children: b.children.map(toNode) };
    };
    const kids = (b: B): B[] =>
      b.kind === 'leaf' ? [] : b.kind === 'not' ? [b.child] : b.children;
    const pathTo = (node: B, goal: B): B[] | undefined => {
      if (node === goal) return [node];
      for (const k of kids(node)) {
        const p = pathTo(k, goal);
        if (p) return [node, ...p];
      }
      return undefined;
    };
    const label = (b: B) =>
      b.kind === 'leaf'
        ? b.label
        : b.kind === 'not'
          ? 'NOT'
          : `${b.kind.toUpperCase()} group`;

    const grid = createGrid<Ticket>({
      batching: 'sync',
      rows: tickets,
      columns: ['id', 'priority', 'overdue', 'assignee'].map((id) => ({
        id,
        field: id as keyof Ticket,
      })),
      defaultColDef: { sortable: true },
      getRowId: (row) => String(row.id),
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      height: 320,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    const builder = demo.box('Builder');
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    const status = demo.output('Result count', '', 'Result');
    const tree = doc.createElement('ul');
    tree.setAttribute('role', 'tree');
    tree.setAttribute('aria-label', 'Filter builder');
    tree.style.listStyle = 'none';
    const jsonRegion = doc.createElement('div');
    jsonRegion.setAttribute('role', 'region');
    jsonRegion.setAttribute('aria-label', 'Filter AST');
    const pre = doc.createElement('pre');
    jsonRegion.append(pre);
    const undoBar = doc.createElement('div');
    builder.append(error, tree, jsonRegion, undoBar);

    const select = demo.select(
      'Condition',
      Object.keys(conditions).map((name) => [name, name] as const),
      () => undefined,
    );
    const button = (text: string, run: () => void, inToolbar = false) => {
      const act = () => {
        error.textContent = '';
        run();
        refresh();
      };
      if (inToolbar) return demo.button(text, act);
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'wgd-btn';
      b.textContent = text;
      b.addEventListener('click', act);
      return b;
    };

    const container = (): B | undefined => {
      let t = selected;
      if (t.kind === 'leaf') {
        const parent = pathTo(root, t)?.at(-2);
        if (!parent) return undefined;
        t = parent;
      }
      if (t.kind === 'not') {
        error.textContent = 'A NOT node accepts exactly one child.';
        return undefined;
      }
      return t;
    };
    const addCondition = () => {
      const t = container();
      if (!t || t.kind === 'leaf' || t.kind === 'not') return;
      const name = select.value;
      const leaf = conditions[name];
      if (leaf) t.children.push({ kind: 'leaf', label: name, leaf });
    };
    const addGroup = () => {
      const t = container();
      if (!t || t.kind === 'leaf' || t.kind === 'not') return;
      if ((pathTo(root, t)?.length ?? 0) >= MAX_DEPTH) {
        error.textContent = `Groups can nest at most ${MAX_DEPTH} levels.`;
        return;
      }
      const group: B = { kind: 'and', children: [] };
      t.children.push(group);
      selected = group;
    };
    const toggle = () => {
      if (selected.kind === 'and') selected.kind = 'or';
      else if (selected.kind === 'or') selected.kind = 'and';
      else error.textContent = 'Only AND and OR groups have an operator.';
    };
    const wrap = () => {
      const path = pathTo(root, selected) ?? [];
      const parent = path.at(-2);
      const wrapper: B = { kind: 'not', child: selected };
      if (!parent) root = wrapper;
      else if (parent.kind === 'not') parent.child = wrapper;
      else if (parent.kind !== 'leaf') {
        const at = parent.children.indexOf(selected);
        parent.children[at] = wrapper;
      }
      selected = wrapper;
    };
    const remove = () => {
      undo = structuredClone(root);
      let goal = selected;
      for (;;) {
        const path = pathTo(root, goal) ?? [];
        const parent = path.at(-2);
        if (!parent) {
          root = { kind: 'and', children: [] };
          selected = root;
          return;
        }
        if (parent.kind === 'not') {
          goal = parent;
          continue;
        }
        if (parent.kind !== 'leaf')
          parent.children.splice(parent.children.indexOf(goal), 1);
        selected = parent;
        return;
      }
    };

    const build = (node: B, level: number): HTMLElement => {
      const li = doc.createElement('li');
      li.setAttribute('role', 'treeitem');
      li.setAttribute('aria-label', label(node));
      li.setAttribute('aria-level', String(level));
      li.setAttribute('aria-selected', String(node === selected));
      li.tabIndex = node === selected ? 0 : -1;
      li.style.cssText = `padding:6px;${node === selected ? 'outline:2px solid currentColor' : ''}`;
      const text = doc.createElement('span');
      text.textContent = label(node);
      li.append(text);
      if (node.kind !== 'leaf') {
        const ul = doc.createElement('ul');
        ul.setAttribute('role', 'group');
        ul.append(...kids(node).map((k) => build(k, level + 1)));
        li.append(ul);
      }
      owners.set(li, node);
      li.addEventListener('click', (event) => {
        event.stopPropagation();
        selected = node;
        refresh();
      });
      li.addEventListener('keydown', (event) => {
        if (event.target !== li) return;
        const items = Array.from(tree.querySelectorAll('[role=treeitem]'));
        const at = items.indexOf(li);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const next = items[at + (event.key === 'ArrowDown' ? 1 : -1)];
          const owner = next && owners.get(next);
          if (owner) selected = owner;
        } else if (event.key === 'Delete') {
          remove();
        } else if (event.key === 'Enter') {
          error.textContent = '';
          toggle();
        } else return;
        event.preventDefault();
        refresh();
      });
      return li;
    };

    function refresh(): void {
      const hadFocus = tree.contains(doc.activeElement);
      owners.clear();
      tree.replaceChildren(build(root, 1));
      const checked = validateFilterNode(toNode(root), fields, {
        maxFilterDepth: MAX_DEPTH,
      });
      const ast = checked.node ? normalizeFilter(checked.node) : undefined;
      pre.textContent = ast ? JSON.stringify(ast, null, 2) : 'null';
      const rows = tickets.filter(
        (t) =>
          !ast ||
          evaluateFilterNode(
            ast,
            (f) => (t as unknown as Record<string, unknown>)[f],
            fields,
          ),
      );
      status.value = `${rows.length} of ${tickets.length} tickets`;
      grid.setRows(rows);
      demo.refresh();
      tree.hidden = showJson;
      jsonRegion.hidden = !showJson;
      undoBar.replaceChildren(
        ...(undo
          ? [
              button('Undo delete', () => {
                if (undo) root = undo;
                undo = undefined;
                selected = root;
              }),
            ]
          : []),
      );
      if (hadFocus) {
        for (const [el, node] of owners)
          if (node === selected) (el as HTMLElement).focus();
      }
    }

    button('Add condition', addCondition, true);
    button('Add group', addGroup, true);
    button('Toggle group operator', toggle, true);
    button('Wrap in NOT', wrap, true);
    button('Delete node', remove, true);
    button(
      'Toggle tree/JSON view',
      () => {
        showJson = !showJson;
      },
      true,
    );
    refresh();
  },
} satisfies Example;
