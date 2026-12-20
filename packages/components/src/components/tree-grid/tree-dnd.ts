import {
  type PropertyDeclarations,
  type TemplateResult,
  nothing,
  html,
} from 'lit';
import type { TreeDragPreviewContext } from './tree-dnd-types.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeDndTransfer } from './tree-dnd-transfer.js';

/** Drag and drop restructuring of the tree grid. */
export class TreeDnd extends TreeDndTransfer {
  static properties: PropertyDeclarations = {
    rowDragEnabled: { attribute: 'row-drag-enabled', type: Boolean },
    rowDragMode: { attribute: 'row-drag-mode' },
    dropZoneRatio: { attribute: 'drop-zone-ratio', type: Number },
    allowDropInside: { attribute: 'allow-drop-inside', type: Boolean },
    allowDropInsideLeaves: {
      attribute: 'allow-drop-inside-leaves',
      type: Boolean,
    },
    insideInsertPosition: { attribute: 'inside-insert-position' },
    canDrop: { attribute: false },
    maxDepth: { attribute: 'max-depth', type: Number },
    multiDragEnabled: { attribute: 'multi-drag-enabled', type: Boolean },
    dedupeDescendants: { attribute: 'dedupe-descendants', type: Boolean },
    autoExpandOnHover: { attribute: 'auto-expand-on-hover', type: Boolean },
    autoExpandDelayMs: { attribute: 'auto-expand-delay-ms', type: Number },
    restoreAutoExpandedOnLeave: {
      attribute: 'restore-auto-expanded-on-leave',
      type: Boolean,
    },
    autoScroll: { attribute: 'auto-scroll', type: Boolean },
    autoScrollEdgePx: { attribute: 'auto-scroll-edge-px', type: Number },
    autoScrollMaxSpeed: { attribute: 'auto-scroll-max-speed', type: Number },
    dragHandle: { attribute: 'drag-handle' },
    dragHandleColumnPosition: { attribute: 'drag-handle-column-position' },
    isRowDraggable: { attribute: false },
    dragThresholdPx: { attribute: 'drag-threshold-px', type: Number },
    keyboardMoveEnabled: { attribute: 'keyboard-move-enabled', type: Boolean },
    moveKeyBindings: { attribute: false },
    dropIndicatorRenderer: { attribute: false },
    dragPreviewRenderer: { attribute: false },
    dragPreviewMode: { attribute: 'drag-preview-mode' },
    dragPreviewOffset: { attribute: 'drag-preview-offset', type: Number },
    showIndentGuide: { attribute: 'show-indent-guide', type: Boolean },
    dragWhenSorted: { attribute: 'drag-when-sorted' },
    filteredSiblingPlacement: { attribute: 'filtered-sibling-placement' },
    externalDropEnabled: { attribute: 'external-drop-enabled', type: Boolean },
    acceptedDropTypes: { attribute: false },
    externalDropConverter: { attribute: false },
    externalDragEnabled: { attribute: 'external-drag-enabled', type: Boolean },
    dragDataSerializer: { attribute: false },
    removeOnExternalMove: {
      attribute: 'remove-on-external-move',
      type: Boolean,
    },
    dragGroup: { attribute: 'drag-group' },
    allowCrossGridDrop: { attribute: 'allow-cross-grid-drop', type: Boolean },
    copyModifierKey: { attribute: 'copy-modifier-key' },
    crossGridNodeTransform: { attribute: false },
    persistMove: { attribute: false },
    optimisticMoves: { attribute: 'optimistic-moves', type: Boolean },
    lazyMoveLoad: { attribute: 'lazy-move-load' },
    moveHistoryLimit: { attribute: 'move-history-limit', type: Number },
    animateCancel: { attribute: 'animate-cancel', type: Boolean },
    touchDragEnabled: { attribute: 'touch-drag-enabled', type: Boolean },
    touchDragDelayMs: { attribute: 'touch-drag-delay-ms', type: Number },
    touchDropZoneRatio: { attribute: 'touch-drop-zone-ratio', type: Number },
    dragHapticFeedback: { attribute: 'drag-haptic-feedback', type: Boolean },
    pointerTypes: { attribute: false },
  };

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

  rowState(id: string): {
    dragging: string | undefined;
    drop: string | undefined;
    invalid: string | undefined;
    reason: string | undefined;
  } {
    const over = this.over;
    return {
      dragging: this.dragged.some((n) => n.id === id) ? 'true' : undefined,
      drop: over && over.id === id ? over.position : undefined,
      invalid: over && over.id === id && !over.valid ? 'true' : undefined,
      reason: over && over.id === id && !over.valid ? over.reason : undefined,
    };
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

  renderHandle(id: string): TemplateResult | typeof nothing {
    if (!this.g.rowDragEnabled || (this.g.dragHandle ?? 'row') !== 'column')
      return nothing;
    const can = this.draggable(id);
    return html`<span
      class="drag-handle"
      data-drag-handle
      aria-hidden="true"
      data-disabled=${can ? nothing : 'true'}
      >⠿</span
    >`;
  }

  renderLive(): TemplateResult | typeof nothing {
    return this.announcement
      ? html`<div class="sr-only" role="status" aria-live="polite">
          ${this.announcement}
        </div>`
      : nothing;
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
