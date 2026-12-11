import { afterEach, describe, expect, test } from 'vitest';
import './step-tree.js';
import { buildStepTree, countDescendants, deriveStepStatus, stepDepth } from './step-tree.js';
import type { ChatStepNode } from '../chat-core.js';

type Tree = HTMLElement & { steps: ChatStepNode[]; expandAll(): void; collapseAll(): void; updateComplete: Promise<boolean> };
afterEach(() => document.body.replaceChildren());
async function mount(steps: ChatStepNode[]) {
  const el = document.createElement('war-chat-step-tree') as Tree;
  el.steps = steps;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const researcher: ChatStepNode = {
  label: 'Research',
  agent: 'researcher',
  children: [
    { label: 'search', status: 'done' },
    { label: 'open page', status: 'done' },
    { label: 'summarize', status: 'done', children: [{ label: 'a', status: 'done', children: [{ label: 'b', status: 'done', children: [{ label: 'c', status: 'done' }] }] }] },
  ],
};

describe('nested agent steps (CHAT-A07-F09)', () => {
  test('parent summary counts children; collapsed by default; expanding keeps grandchildren collapsed', async () => {
    const el = await mount([researcher]);
    const root = el.shadowRoot!;
    expect(root.querySelector('[part="summary"]')!.textContent).toBe('6 steps');
    expect(root.querySelectorAll('li')).toHaveLength(1);
    root.querySelector<HTMLButtonElement>('[part="toggle"]')!.click();
    await el.updateComplete;
    expect(root.querySelectorAll('li')).toHaveLength(4);
    expect(root.querySelector('li')!.getAttribute('aria-expanded')).toBe('true');
    const levels = [...root.querySelectorAll('li')].map((l) => l.getAttribute('aria-level'));
    expect(levels).toEqual(['1', '2', '2', '2']);
  });

  test('expand all and collapse all; four levels nest with consistent levels', async () => {
    const el = await mount([researcher]);
    el.expandAll();
    await el.updateComplete;
    const levels = [...el.shadowRoot!.querySelectorAll('li')].map((l) => Number(l.getAttribute('aria-level')));
    expect(Math.max(...levels)).toBe(stepDepth(researcher) + 0);
    expect(stepDepth(researcher)).toBeGreaterThanOrEqual(4);
    el.collapseAll();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('li')).toHaveLength(1);
  });

  test('status is derived from children unless explicit; a failing child does not fail an explicit parent', () => {
    const kids: ChatStepNode[] = [{ label: 'x', status: 'done' }, { label: 'y', status: 'error' }];
    expect(deriveStepStatus({ label: 'p', children: kids })).toBe('error');
    expect(deriveStepStatus({ label: 'p', status: 'done', children: kids })).toBe('done');
    expect(deriveStepStatus({ label: 'p', children: [{ label: 'x', status: 'done' }, { label: 'z' }] })).toBe('running');
    expect(deriveStepStatus({ label: 'p', children: [{ label: 'x', status: 'done' }] })).toBe('done');
    expect(countDescendants(researcher)).toBe(6);
  });

  test('children arriving before their parent are attached once it arrives', () => {
    const flat: ChatStepNode[] = [
      { id: 'c1', parentId: 'p', label: 'child 1', status: 'done' },
      { id: 'c2', parentId: 'p', label: 'child 2', status: 'done' },
      { id: 'p', label: 'parent' },
    ];
    const tree = buildStepTree(flat);
    expect(tree).toHaveLength(1);
    expect(tree[0]!.children!.map((c) => c.label)).toEqual(['child 1', 'child 2']);
    expect(buildStepTree([{ id: 'o', parentId: 'missing', label: 'orphan' }])).toHaveLength(1);
  });
});
