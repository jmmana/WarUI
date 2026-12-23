import {
  type PropertyDeclarations,
  type TemplateResult,
  nothing,
  html,
} from 'lit';
import type { TreeDragPreviewContext } from './tree-dnd-types.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeDndTransfer } from './tree-dnd-transfer.js';
import { TREE_DND_PROPERTIES } from './tree-dnd-properties.js';

/** Drag and drop restructuring of the tree grid. */
export class TreeDnd extends TreeDndTransfer {
  static properties: PropertyDeclarations = TREE_DND_PROPERTIES;

  // ----------------------------------------------------------- rendering

  renderPreview(): TemplateResult | typeof nothing {
    if (!this.dragged.length) return nothing;
    const valid = this.over?.valid ?? true;
    const ctx: TreeDragPreviewContext = {
      nodes: this.dragged,
      valid,
      operation: this.operation,
    };
    const mode = this.g.dragPreviewMode ?? 'row';
    const body =
      this.g.dragPreviewRenderer && mode === 'custom'
        ? this.g.dragPreviewRenderer(ctx)
        : mode === 'compact'
          ? html`${this.dragged.length > 1 ? `${this.dragged.length} items` : this.label(this.dragged[0]!)}`
          : html`${this.dragged.map((n) => this.label(n)).join(', ')}`;
    const off = this.g.dragPreviewOffset ?? 12;
    return html`<div
      class="drag-preview"
      part="drag-preview"
      data-valid=${String(valid)}
      data-operation=${this.operation}
      style=${cssomStyle({
        'inset-inline-start': `${this.pointer.x + off}px`,
        'inset-block-start': `${this.pointer.y + off}px`,
      })}
    >
      ${body}
    </div>`;
  }

  renderIndicator(id: string): TemplateResult | typeof nothing {
    const over = this.over;
    if (!over || over.id !== id) return nothing;
    const target = this.node(id)!;
    const level =
      this.getNodeLevel(id) + (over.position === 'inside' ? 1 : 0) - 1;
    if (this.g.dropIndicatorRenderer)
      return html`<span
        class="drop-indicator"
        part="drop-indicator"
        data-position=${over.position}
        >${this.g.dropIndicatorRenderer({ position: over.position, target, level, valid: over.valid })}</span
      >`;
    return html`<span
      class="drop-indicator"
      part="drop-indicator"
      data-position=${over.position}
      data-valid=${String(over.valid)}
      data-level=${level}
      title=${over.reason ?? ''}
      >${this.g.showIndentGuide ? html`<span class="drop-guide" data-level=${level}></span>` : nothing}</span
    >`;
  }

  guards(): { call: number } {
    return { call: this.dragCalls };
  }

  validity() {
    return this.lastValidity;
  }

  focusTarget() {
    return this.focusId;
  }
}

export type {
  TreeDropPosition,
  TreeMoveSource,
  TreeDropContext,
  TreeMoveResult,
  TreeMoveRecord,
  TreeDropIndicatorContext,
  TreeDragPreviewContext,
  TreeDndProps,
} from './tree-dnd-types.js';
