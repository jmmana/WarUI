import { type WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { type TransferDropContext, type TransferDropVerdict } from './transfer-list-data-types.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListSearchProperties } from './transfer-list-props-search.js';

/** Declares the drag and drop properties and events of the transfer list. */
export class TransferListDragProperties extends TransferListSearchProperties {
  static override properties: PropertyDeclarations = {
    dragDrop: { attribute: false },
    transferMode: { attribute: 'transfer-mode' },
    reorderable: { attribute: false },
    dropPosition: { attribute: 'drop-position' },
    showMoveButtons: { type: Boolean, attribute: 'show-move-buttons' },
    moveButtons: { attribute: false },
    dropIndicator: { attribute: 'drop-indicator', reflect: true },
    renderDropIndicator: { attribute: false },
    multiDrag: { type: Boolean, attribute: 'multi-drag' },
    dragBadge: { attribute: false },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    renderDragPreview: { attribute: false },
    autoScroll: { attribute: false },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    cancelOnEscape: { type: Boolean, attribute: 'cancel-on-escape' },
    revertAnimation: { type: Boolean, attribute: 'revert-animation' },
    keyboardDrag: { attribute: false },
    announcements: { attribute: false },
    touch: { attribute: false },
    pointerTypes: { attribute: false },
    canDrop: { attribute: false },
    dropRules: { attribute: false },
    isItemDraggable: { attribute: false },
    pinnedField: { attribute: 'pinned-field' },
    onBeforeDrop: { attribute: false },
    dropValidation: { attribute: false },
    dragGroup: { attribute: false },
    acceptsTypes: { attribute: false },
    itemType: { attribute: false },
    controlled: { type: Boolean },
    onDragStart: { attribute: false },
    onDragEnd: { attribute: false },
    onDragCancel: { attribute: false },
    onReorder: { attribute: false },
    onDropRejected: { attribute: false },
    onDrop: { attribute: false },
    onTransfer: { attribute: false },
    onExternalDrop: { attribute: false },
    onExternalDragOut: { attribute: false },
    onOrderChange: { attribute: false },
  };

  declare dragDrop:
    | { enabled?: boolean; pointer?: boolean; keyboardGrab?: boolean }
    | undefined;

  declare transferMode: 'move' | 'copy';

  declare reorderable:
    | boolean
    | 'source'
    | 'target'
    | 'both'
    | 'none'
    | { source?: boolean; target?: boolean }
    | undefined;

  declare dropPosition: 'at-pointer' | 'end';

  declare showMoveButtons: boolean;

  declare moveButtons:
    { position?: 'side' | 'bottom'; showEdge?: boolean } | undefined;

  declare dropIndicator: 'line' | 'placeholder' | 'highlight';

  declare renderDropIndicator:
    ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string) | undefined;

  declare multiDrag: boolean;

  declare dragBadge:
    boolean | { format?: (count: number) => string } | undefined;

  declare dragHandle: boolean;

  declare renderDragPreview:
    | ((ctx: { count: number; label: string }) => WarTransferListTemplateResult | string)
    | undefined;

  declare autoScroll:
    boolean | { edgeSize?: number; maxSpeed?: number } | undefined;

  declare dragThreshold: number;

  declare cancelOnEscape: boolean;

  declare revertAnimation: boolean;

  declare keyboardDrag: { enabled?: boolean; grabKey?: string } | undefined;

  declare announcements:
    | Record<
        string,
        string | ((vars: Record<string, string | number>) => string)
      >
    | undefined;

  declare touch:
    | { activationDelay?: number; tolerance?: number; haptics?: boolean }
    | undefined;

  declare pointerTypes:
    { mouse?: boolean; pen?: boolean; touch?: boolean } | undefined;

  declare canDrop:
    ((ctx: TransferDropContext) => TransferDropVerdict) | undefined;

  declare dropRules:
    | ReadonlyArray<(ctx: TransferDropContext) => TransferDropVerdict>
    | undefined;

  declare isItemDraggable: ((item: unknown) => boolean) | undefined;

  declare pinnedField: string;

  declare onBeforeDrop:
    | ((ctx: TransferDropContext) => boolean | void | Promise<boolean | void>)
    | undefined;

  declare dropValidation: { mode?: 'blocking' | 'optimistic' } | undefined;

  declare dragGroup: string | { name: string } | undefined;

  declare acceptsTypes: readonly unknown[] | undefined;

  declare itemType: string | ((item: unknown) => unknown) | undefined;

  declare controlled: boolean;

  declare onDragStart: ((detail: Record<string, unknown>) => void) | undefined;

  declare onDragEnd: ((detail: Record<string, unknown>) => void) | undefined;

  declare onDragCancel: ((detail: Record<string, unknown>) => void) | undefined;

  declare onReorder: ((detail: Record<string, unknown>) => void) | undefined;

  declare onDropRejected:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onDrop: ((detail: Record<string, unknown>) => void) | undefined;

  declare onTransfer: ((detail: Record<string, unknown>) => void) | undefined;

  declare onExternalDrop:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onExternalDragOut:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onOrderChange:
    ((detail: Record<string, unknown>) => void) | undefined;

  constructor() {
    super();
    this.transferMode = 'move';
    this.dropPosition = 'at-pointer';
    this.dropIndicator = 'line';
    this.multiDrag = true;
    this.dragThreshold = 4;
    this.cancelOnEscape = true;
    this.pinnedField = 'pinned';
    this.controlled = false;
  }
}
