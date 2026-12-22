import { html, css, nothing, type TemplateResult } from 'lit';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra } from './base.js';
import type { ChatStepNode, WarChatStepStatus } from '../chat-core.js';

/** Nested agent steps (CHAT-A07-F09). */

/** Status of a node: the explicit one, else derived (error > running > warning > done) from its children. */
export function deriveStepStatus(node: ChatStepNode): WarChatStepStatus {
  if (node.status) return node.status;
  const kids = node.children ?? [];
  if (!kids.length) return 'running';
  const all = kids.map(deriveStepStatus);
  for (const s of ['error', 'running', 'warning'] as const) if (all.includes(s)) return s;
  return 'done';
}

/** Number of descendant steps. */
export function countDescendants(node: ChatStepNode): number {
  return (node.children ?? []).reduce((n, c) => n + 1 + countDescendants(c), 0);
}

/** Depth of the tree (a leaf is 1). */
export function stepDepth(node: ChatStepNode): number {
  return 1 + Math.max(0, ...(node.children ?? []).map(stepDepth));
}

/**
 * Builds a tree from a flat list in which a step names its `parentId`. A child that arrives before
 * its parent is kept aside and attached when the parent shows up; unresolved ones stay at the root.
 */
export function buildStepTree(flat: readonly ChatStepNode[]): ChatStepNode[] {
  const byId = new Map<string, ChatStepNode>();
  for (const s of flat) if (s.id) byId.set(s.id, { ...s, children: [...(s.children ?? [])] });
  const roots: ChatStepNode[] = [];
  for (const s of flat) {
    const node = s.id ? byId.get(s.id)! : { ...s, children: [...(s.children ?? [])] };
    const parent = s.parentId ? byId.get(s.parentId) : undefined;
    if (parent && parent !== node) parent.children!.push(node);
    else roots.push(node);
  }
  return roots;
}

const words: Record<WarChatStepStatus, string> = {
  running: 'running',
  done: 'done',
  warning: 'warning',
  error: 'failed',
};
const marks: Record<WarChatStepStatus, string> = { running: '◌', done: '✓', warning: '⚠', error: '✕' };

/**
 * Collapsible tree of steps with sub-agent children, summarized by count and status.
 * @tag war-chat-step-tree
 * @csspart node - One step row.
 * @csspart toggle - The expand button of a parent.
 * @csspart summary - "3 steps · 1 failed".
 */
export class WarChatStepTree extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host { display: block; }
      ul { list-style: none; margin: 0; padding: 0; }
      ul ul { padding-inline-start: var(--war-space-md, 1rem); }
      [data-status='error'] > [part='node'] { color: var(--war-color-error); }
      [data-status='done'] > [part='node'] [part='mark'] { color: var(--war-color-success); }
      button { font: inherit; }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    steps: { attribute: false },
    expanded: { attribute: false },
  };
  declare steps: ChatStepNode[];
  /** Paths of the expanded parents, e.g. `0`, `0.1`. */
  declare expanded: Set<string>;

  constructor() {
    super();
    this.steps = [];
    this.expanded = new Set();
  }

  /** Expands every parent. */
  expandAll(): void {
    const next = new Set<string>();
    const walk = (nodes: readonly ChatStepNode[], prefix: string) =>
      nodes.forEach((n, i) => {
        const path = prefix ? `${prefix}.${i}` : `${i}`;
        if (n.children?.length) {
          next.add(path);
          walk(n.children, path);
        }
      });
    walk(this.steps, '');
    this.expanded = next;
  }

  collapseAll(): void {
    this.expanded = new Set();
  }

  private toggle(path: string): void {
    // Only this parent changes; its children stay collapsed.
    const next = new Set(this.expanded);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    this.expanded = next;
    this.dispatchEvent(
      new CustomEvent('war-chat-step-toggle', { bubbles: true, composed: true, detail: { path, open: next.has(path) } }),
    );
  }

  private formatSummary(node: ChatStepNode): string {
    const n = countDescendants(node);
    const failed = (node.children ?? []).filter((c) => deriveStepStatus(c) === 'error').length;
    const steps = this.f(this.t.stepCount, { count: n });
    return failed ? `${steps} · ${this.f(this.t.stepsFailed, { count: failed })}` : steps;
  }

  private renderList(nodes: readonly ChatStepNode[], prefix: string, level: number): TemplateResult {
    return html`<ul role=${level === 1 ? 'tree' : 'group'}>
      ${nodes.map((n, i) => {
        const path = prefix ? `${prefix}.${i}` : `${i}`;
        const status = deriveStepStatus(n);
        const parent = !!n.children?.length;
        const open = parent && this.expanded.has(path);
        return html`<li role="treeitem" aria-level=${level} aria-expanded=${parent ? String(open) : nothing} data-status=${status}>
          <span part="node"
            ><span part="mark" aria-hidden="true">${marks[status]}</span>
            ${n.agent ? html`<strong>${n.agent}</strong> ` : nothing}${n.label}
            <span part="status">(${words[status]})</span>
            ${parent
              ? html`<button type="button" part="toggle" aria-label=${this.f(open ? this.t.collapseStep : this.t.expandStep, { label: n.label })} @click=${() => this.toggle(path)}>
                  <span part="summary">${this.formatSummary(n)}</span>
                </button>`
              : nothing}
            ${n.detail && !parent ? html`<small part="detail">${n.detail}</small>` : nothing}</span
          >${open ? this.renderList(n.children!, path, level + 1) : nothing}
        </li>`;
      })}
    </ul>`;
  }

  protected override render() {
    return this.steps.length ? this.renderList(this.steps, '', 1) : nothing;
  }
}

defineWarElement('chat-step-tree', WarChatStepTree);
