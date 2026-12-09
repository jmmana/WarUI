import { checkQueryLimits, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = checkQueryLimits(filter, {
  limits: { maxDepth: 8, maxNodes: 100 },
});
if (!result.ok) console.log(result.issues[0].message);`;

const unlimited = Number.MAX_SAFE_INTEGER;

function build(i: number, n: number): unknown {
  const left = 2 * i + 1;
  if (left >= n) return { field: 'name', op: 'eq', value: 'x' };
  const children = [build(left, n)];
  if (left + 1 < n) children.push(build(left + 1, n));
  return { type: 'or', children };
}

export default {
  featureId: 'GRID-A05-F11',
  title: 'Complexity budgets and resource limits',
  description:
    'Build filter trees and watch depth and node meters against limits.',
  expectedBehavior:
    'Meters fill as the tree grows. A tree over a limit is blocked on the client when enforcement is on, and validation reports LIMIT_EXCEEDED either way.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'checkQueryLimits',
      description: 'Checks a filter tree against limits.',
    },
    {
      kind: 'Property',
      name: 'limits.maxDepth',
      type: 'number',
      description: 'Deepest allowed nesting.',
    },
    {
      kind: 'Property',
      name: 'limits.maxNodes',
      type: 'number',
      description: 'Most nodes in a tree.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host) {
    const doc = host.ownerDocument;
    interface Line {
      path: string;
      kind: string;
    }
    const limits = { maxDepth: 8, maxNodes: 100 };
    let count = 20;
    let enforce = true;
    const probe = { maxDepth: unlimited, maxNodes: unlimited };
    let tree: unknown = { type: 'and', children: [] };
    const grid = createGrid<Line>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'path', field: 'path', header: 'Node path', width: 260 },
        { id: 'kind', field: 'kind', header: 'Kind' },
      ],
      getRowId: (row) => row.path,
    });
    const demo = mountGridDemo(host, {
      grid,
      label: 'Filter tree nodes',
      height: 260,
      selection: 'none',
      editable: [],
      hideStatus: true,
    });
    const number = (
      label: string,
      value: number,
      apply: (n: number) => void,
    ) => {
      const input = demo.input(
        label,
        { type: 'number', min: '0', max: '20000' },
        () => undefined,
      );
      input.value = String(value);
      input.addEventListener('change', () => {
        apply(Number(input.value));
        refresh(status.value);
      });
    };
    number('Max depth', limits.maxDepth, (n) => (limits.maxDepth = n));
    number('Max nodes', limits.maxNodes, (n) => (limits.maxNodes = n));
    number('Nodes to generate', count, (n) => (count = n));
    demo.toggle('Enforce on client', true, (on) => {
      enforce = on;
    });
    const status = demo.output('Limit status', '', 'Limits');
    status.setAttribute('role', 'status');
    const meters = doc.createElement('div');
    demo.box('Budgets').append(meters);
    const meter = (label: string, now: number, max: number) => {
      const el = doc.createElement('div');
      el.setAttribute('role', 'meter');
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-valuemin', '0');
      el.setAttribute('aria-valuemax', String(max));
      el.setAttribute('aria-valuenow', String(Math.min(now, max)));
      el.setAttribute('aria-valuetext', `${now} of ${max}`);
      el.textContent = `${label}: ${now} of ${max}`;
      return el;
    };
    const flatten = (node: unknown, path: string, out: Line[]) => {
      if (out.length >= 2000 || typeof node !== 'object' || node === null)
        return;
      const item = node as {
        type?: string;
        children?: unknown[];
        child?: unknown;
      };
      out.push({ path, kind: item.type ?? 'condition' });
      item.children?.forEach((child, i) => flatten(child, `${path}/${i}`, out));
      if (item.child) flatten(item.child, `${path}/0`, out);
    };
    const refresh = (message: string) => {
      const { stats } = checkQueryLimits(tree, { limits: probe });
      meters.replaceChildren(
        meter('Depth', stats.depth, limits.maxDepth),
        meter('Nodes', stats.nodes, limits.maxNodes),
      );
      status.value = message;
      const rows: Line[] = [];
      flatten(tree, '', rows);
      grid.setRows(rows.map((r) => ({ ...r, path: r.path || '(root)' })));
      demo.refresh();
    };
    const propose = (candidate: unknown) => {
      const result = checkQueryLimits(candidate, { limits });
      const issue = result.issues[0];
      if (issue && enforce) {
        status.value = `Blocked: ${issue.message}`;
        return;
      }
      tree = candidate;
      refresh(issue ? `Server validation: ${issue.message}` : 'Within limits');
    };
    demo.button('Add condition', () => {
      const children = (tree as { children?: unknown[] }).children ?? [];
      propose({
        type: 'and',
        children: [...children, { field: 'name', op: 'eq', value: 'x' }],
      });
    });
    demo.button('Generate random tree', () => propose(build(0, count)));
    demo.button('Generate deep not chain', () => {
      let node: unknown = { field: 'name', op: 'eq', value: 'x' };
      for (let i = 1; i < count; i++) node = { type: 'not', child: node };
      propose(node);
    });
    refresh('Within limits');
  },
} satisfies Example;
