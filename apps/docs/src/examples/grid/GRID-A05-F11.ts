import { checkQueryLimits } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'maxDepth',
      label: 'Max depth',
      type: 'number',
      default: 8,
      min: 0,
      max: 50,
    },
    {
      name: 'maxNodes',
      label: 'Max nodes',
      type: 'number',
      default: 100,
      min: 0,
      max: 20000,
    },
    {
      name: 'count',
      label: 'Nodes to generate',
      type: 'number',
      default: 20,
      min: 1,
      max: 20000,
    },
    {
      name: 'enforce',
      label: 'Enforce on client',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(host, values) {
    const doc = host.ownerDocument;
    const limits = {
      maxDepth: Number(values.maxDepth),
      maxNodes: Number(values.maxNodes),
    };
    const probe = { maxDepth: unlimited, maxNodes: unlimited };
    let tree: unknown = { type: 'and', children: [] };
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const meters = doc.createElement('div');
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
    const refresh = (message: string) => {
      const { stats } = checkQueryLimits(tree, { limits: probe });
      meters.replaceChildren(
        meter('Depth', stats.depth, limits.maxDepth),
        meter('Nodes', stats.nodes, limits.maxNodes),
      );
      status.textContent = message;
    };
    const propose = (candidate: unknown) => {
      const result = checkQueryLimits(candidate, { limits });
      const issue = result.issues[0];
      if (issue && values.enforce) {
        status.textContent = `Blocked: ${issue.message}`;
        return;
      }
      tree = candidate;
      refresh(issue ? `Server validation: ${issue.message}` : 'Within limits');
    };
    const add = action(doc, 'Add condition', () => {
      const children = (tree as { children?: unknown[] }).children ?? [];
      propose({
        type: 'and',
        children: [...children, { field: 'name', op: 'eq', value: 'x' }],
      });
    });
    const generate = action(doc, 'Generate random tree', () =>
      propose(build(0, Number(values.count))),
    );
    const deep = action(doc, 'Generate deep not chain', () => {
      let node: unknown = { field: 'name', op: 'eq', value: 'x' };
      for (let i = 1; i < Number(values.count); i++)
        node = { type: 'not', child: node };
      propose(node);
    });
    refresh('Within limits');
    host.append(add, generate, deep, meters, status);
  },
} satisfies Example;
