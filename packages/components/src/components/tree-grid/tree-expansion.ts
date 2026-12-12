import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid, TreeColumn } from './war-tree-grid.js';
import {
  nodeState,
  type TreeExpandSource,
  type TreeLoadState,
  type TreeNode,
  type TreeRow,
} from './tree-model.js';

/** Expansion behaviour of the grid: pointer, keyboard, bulk and focus. */
export class TreeExpansion {
  static properties: PropertyDeclarations = {};

  private focusId: string | undefined;
  private rows: TreeRow[] = [];

  constructor(private readonly grid: WarTreeGrid) {}

  sync(changed: PropertyValues): void {
    void changed;
  }
  dispose(): void {
    /* nothing to release yet */
  }

  treeField(
    shown: readonly TreeColumn[],
    all: readonly TreeColumn[] | undefined,
  ): string {
    void all;
    return this.grid.treeColumn ?? shown[0]?.field ?? 'name';
  }

  rendered(rows: TreeRow[]): void {
    this.rows = rows;
    if (!this.focusId || !rows.some((r) => r.key === this.focusId))
      this.focusId = rows.find((r) => r.kind === 'node')?.key;
  }

  focusedId(): string | undefined {
    return this.focusId;
  }

  tabIndexFor(id: string): number {
    return id === this.focusId ? 0 : -1;
  }

  renderToggle(
    node: TreeNode,
    expandable: boolean,
    open: boolean,
    load: TreeLoadState,
  ): TemplateResult {
    void node;
    if (!expandable)
      return html`<span class="toggle spacer" aria-hidden="true"></span>`;
    return html`<span
      class="toggle"
      part="toggle"
      data-toggle
      aria-hidden="true"
    >
      ${load === 'loading' ? html`<span class="spin"></span>` : html`<span class="chev" data-open=${open ? 'true' : nothing}></span>`}
    </span>`;
  }

  private rowOf(event: Event): HTMLElement | null {
    return (
      (event.target as HTMLElement).closest?.<HTMLElement>('.row[data-key]') ??
      null
    );
  }

  onClick = (event: MouseEvent): void => {
    const target = event.target as HTMLElement;
    const row = this.rowOf(event);
    if (!row) return;
    this.focusId = row.dataset['key'];
    if (target.closest('[data-toggle]'))
      this.toggle(row.dataset['key']!, 'pointer');
  };
  onDblClick = (): void => undefined;
  onFocusIn = (event: FocusEvent): void => {
    const row = this.rowOf(event);
    if (row) this.focusId = row.dataset['key'];
  };

  toggle(id: string, source: TreeExpandSource): void {
    void this.grid.model.setExpanded(
      id,
      !this.grid.model.isExpanded(id),
      source,
    );
  }

  onKeydown = (event: KeyboardEvent): void => {
    const row = this.rowOf(event);
    if (!row || event.target !== row) return;
    const id = row.dataset['key']!;
    const model = this.grid.model;
    const node = model.getNode(id);
    if (!node) return;
    const index = this.rows.findIndex((r) => r.key === id);
    const move = (to: TreeRow | undefined) => {
      if (!to) return;
      event.preventDefault();
      this.focusRow(to.key);
    };
    switch (event.key) {
      case 'ArrowDown':
        move(this.rows[index + 1]);
        break;
      case 'ArrowUp':
        move(this.rows[index - 1]);
        break;
      case 'Home':
        move(this.rows[0]);
        break;
      case 'End':
        move(this.rows[this.rows.length - 1]);
        break;
      case 'ArrowRight':
        if (model.isExpandable(node)) {
          event.preventDefault();
          if (!model.isExpanded(id))
            void model.setExpanded(id, true, 'keyboard');
          else move(this.rows[index + 1]);
        }
        break;
      case 'ArrowLeft':
        if (model.isExpanded(id) && model.isExpandable(node)) {
          event.preventDefault();
          void model.setExpanded(id, false, 'keyboard');
        } else if (nodeState(node).parent) {
          event.preventDefault();
          this.focusRow(nodeState(node).parent!.id);
        }
        break;
      default:
    }
  };

  focusRow(key: string): void {
    this.focusId = key;
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>(`.row[data-key="${CSS.escape(key)}"]`)
        ?.focus();
    });
  }
}

void devWarn;
