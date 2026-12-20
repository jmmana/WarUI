import { getCardGroupHost, getCardGroupElement } from './card-group-host.js';
import {
  type GroupCard,
  isCard,
  splitIds,
  SELECTION_MODES,
  dragging,
} from './card-group.js';
import { enumOr } from '../../base/variants.js';
import { isRtl } from './card-i18n.js';
import { WarCardGroup } from './war-card-group.js';
import { CardGroupInternalStateBase } from './card-group-base-internal-state.js';

/** Holds the expand, select, drag and drop and keyboard event handling of the card group. */
export class CardGroupEventsBase extends CardGroupInternalStateBase {
  // Events from the cards

  protected ownCard(event: Event): GroupCard | undefined {
    const card = event.target;
    return isCard(card) && getCardGroupHost(this).cards().includes(card)
      ? card
      : undefined;
  }

  protected readonly onExpand = (event: Event): void => {
    const card = this.ownCard(event);
    if (!card || this.applying) return;
    const open = (event as CustomEvent<{ expanded: boolean }>).detail.expanded;
    const cards = getCardGroupHost(this).cards();
    const exclusive = this.exclusiveExpand;
    let next: string[];
    if (this.controlled) {
      const current = splitIds(this.expandedId);
      const base = exclusive ? current.slice(0, 1) : current;
      next = open
        ? exclusive || !card.id
          ? [card.id].filter(Boolean)
          : [...base.filter((id) => id !== card.id), card.id]
        : base.filter((id) => id !== card.id);
    } else {
      if (open && exclusive)
        for (const peer of cards)
          if (peer !== card && peer.collapsible && peer.expanded) {
            peer.expanded = false;
            this.applying = true;
            peer.dispatchEvent(
              new CustomEvent('war-expand-change', {
                detail: { expanded: false },
                bubbles: true,
                composed: true,
              }),
            );
            this.applying = false;
          }
      next = cards
        .filter((c) => c.collapsible && c.expanded && c.id)
        .map((c) => c.id);
      this.explicit = true;
      this.fromUser = true;
      this.expandedId = next.join(' ');
    }
    this.emit('group-expansion-change', {
      id: card.id,
      expanded: open,
      expandedId: next[0] ?? '',
      expandedIds: next,
      controlled: this.controlled,
    });
    if (!this.controlled) getCardGroupHost(this).save();
  };

  protected readonly onSelect = (event: Event): void => {
    const card = this.ownCard(event);
    if (!card || this.applying) return;
    const mode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (mode === 'none') {
      event.preventDefault();
      return;
    }
    const selected = (event as CustomEvent<{ selected: boolean }>).detail
      .selected;
    if (mode === 'single' && selected)
      for (const peer of getCardGroupHost(this).cards())
        if (peer !== card && peer.selected) {
          peer.selected = false;
          this.applying = true;
          peer.dispatchEvent(
            new CustomEvent('war-select-change', {
              detail: { selected: false, name: peer.name },
              bubbles: true,
              composed: true,
            }),
          );
          this.applying = false;
        }
    queueMicrotask(() => {
      const cards = getCardGroupHost(this).cards();
      const signature = getCardGroupHost(this).selectedIds(cards).join(' ');
      if (signature === this.lastSelection) return;
      this.lastSelection = signature;
      this.emit('group-selection-change', {
        selected: getCardGroupHost(this).selectedIds(cards),
        mode,
      });
      getCardGroupHost(this).save();
    });
  };

  // Dragging between groups

  protected accepts(card: HTMLElement, source: WarCardGroup): boolean {
    if (!this.dragGroup || this.dragGroup !== source.dragGroup) return false;
    try {
      return typeof this.acceptDrop === 'function'
        ? this.acceptDrop(card, source) !== false
        : true;
    } catch {
      return false;
    }
  }

  protected mark(state: 'valid' | 'invalid' | 'none'): void {
    if (state === 'none') this.removeAttribute('data-drop-target');
    else this.setAttribute('data-drop-target', state);
  }

  /** `valid`, `invalid` or `none`: how this group answers the card being dragged over it. */
  get dropTarget(): 'valid' | 'invalid' | 'none' {
    const state = this.getAttribute('data-drop-target');
    return state === 'valid' || state === 'invalid' ? state : 'none';
  }

  protected readonly onDragStart = (event: Event): void => {
    const card = this.ownCard(event);
    if (!card) return;
    dragging.card = card;
    dragging.origin = this;
  };

  protected foreignDrag(
    event: Event,
  ): { card: HTMLElement; origin: WarCardGroup } | undefined {
    const { card, origin } = dragging;
    if (!card || !(origin instanceof WarCardGroup) || !this.dragGroup)
      return undefined;
    if (
      origin === getCardGroupElement(this) ||
      event.composedPath().includes(origin)
    )
      return undefined;
    return { card, origin };
  }

  protected readonly onDragOver = (event: DragEvent): void => {
    const drag = this.foreignDrag(event);
    if (!drag) return;
    event.stopPropagation();
    const valid = this.accepts(drag.card, drag.origin);
    this.mark(valid ? 'valid' : 'invalid');
    if (valid) event.preventDefault();
    if (event.dataTransfer)
      event.dataTransfer.dropEffect = valid ? 'move' : 'none';
  };

  protected readonly onDragLeave = (event: DragEvent): void => {
    if (!event.relatedTarget || !this.contains(event.relatedTarget as Node))
      this.mark('none');
  };

  protected readonly onDrop = (event: DragEvent): void => {
    const drag = this.foreignDrag(event);
    if (!drag) return;
    event.stopPropagation();
    this.mark('none');
    if (!this.accepts(drag.card, drag.origin)) return;
    event.preventDefault();
    drag.origin.moveCard(
      drag.card,
      getCardGroupElement(this),
      this.indexAt(event),
      'pointer',
    );
    dragging.card = undefined;
    dragging.origin = undefined;
  };

  protected readonly onDragEnd = (): void => {
    dragging.card = undefined;
    dragging.origin = undefined;
    for (const group of this.ownerDocument.querySelectorAll('war-card-group'))
      group.removeAttribute('data-drop-target');
  };

  protected indexAt(event: DragEvent): number {
    const target = event.target;
    const over = target instanceof Element ? target.closest('war-card') : null;
    const cards = getCardGroupHost(this).cards();
    const index = over ? cards.indexOf(over as GroupCard) : -1;
    if (!over || index < 0) return -1;
    const rect = over.getBoundingClientRect();
    const before =
      this.orientation === 'horizontal'
        ? isRtl(this, this.i18n, this.direction)
          ? event.clientX >= rect.left + rect.width / 2
          : event.clientX < rect.left + rect.width / 2
        : event.clientY < rect.top + rect.height / 2;
    return before ? index : index + 1;
  }

  /** Alt+Shift+Arrow moves the focused card to the previous or next group of the same `drag-group`. */
  protected readonly onKeydown = (event: KeyboardEvent): void => {
    if (
      !event.altKey ||
      !event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      !this.dragGroup
    )
      return;
    const rtl = isRtl(this, this.i18n, this.direction);
    const steps: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: 1,
      ArrowUp: -1,
    };
    const step = steps[event.key];
    const own = getCardGroupHost(this).cards();
    const card = event
      .composedPath()
      .find((node): node is GroupCard => isCard(node) && own.includes(node));
    if (!step || !card) return;
    event.preventDefault();
    event.stopPropagation();
    const root = this.getRootNode() as ParentNode;
    const peers = [
      ...root.querySelectorAll<WarCardGroup>('war-card-group'),
    ].filter((group) => group.dragGroup === this.dragGroup);
    for (
      let i = peers.indexOf(getCardGroupElement(this)) + step;
      i >= 0 && i < peers.length;
      i += step
    ) {
      const target = peers[i];
      if (
        target &&
        getCardGroupHost(this).moveCard(card, target, -1, 'keyboard')
      )
        return;
    }
  };
}
