import { CardStaticApiBase } from './card-base-static-api.js';
import { actionable, linkTarget, guard, onKey, onClick, onAuxClick, onFocus, onPointerDown, onPointerMove, cancelPress, onContextMenu } from './card-input-events.js';
import { getCardHost, getCardElement } from './card-host.js';
import { onDragLeave, onDragEnd } from './card-input-events.js';
import { dropIndex } from './card-interaction.js';
import type { PropertyDeclaration } from 'lit';
import type { WarCard } from './war-card.js';
import { CardPointerStateBase } from './card-base-pointer-state.js';

/** Holds the action, keyboard, click, pointer, context menu and drag handling of the card. */
export class CardActionsPointerBase extends CardPointerStateBase {
  /** A card that reacts to click and keyboard activation. */
  protected get actionable(): boolean {
    return actionable(getCardHost(this));
  }

  protected get linkTarget(): string {
    return linkTarget(getCardHost(this));
  }

  protected readonly guard = (event: Event): void =>
    guard(getCardHost(this), event);

  protected readonly onKey = (event: KeyboardEvent): void =>
    onKey(getCardHost(this), event);

  protected readonly onClick = (event: MouseEvent): void =>
    onClick(getCardHost(this), event);

  protected readonly onAuxClick = (event: MouseEvent): void =>
    onAuxClick(getCardHost(this), event);

  protected readonly onFocus = (): void => onFocus(getCardHost(this));

  protected readonly onPointerDown = (event: PointerEvent): void =>
    onPointerDown(getCardHost(this), event);

  protected readonly onPointerMove = (event: PointerEvent): void =>
    onPointerMove(getCardHost(this), event);

  protected readonly cancelPress = (): void => cancelPress(getCardHost(this));

  protected readonly onContextMenu = (event: MouseEvent): void =>
    onContextMenu(getCardHost(this), event);

  protected readonly onDragStart = (event: DragEvent): void => {
    if (event.target !== this) return;
    if (!this.reorderable || this.disabled || this.readOnly) {
      event.preventDefault();
      return;
    }
    this.cancelPress();
    CardStaticApiBase.dragSource = getCardElement(this);
    this.dragging = true;
    this.setAttribute('data-dragging', '');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', '');
    }
    const list = getCardHost(this).siblings();
    this.emit('drag-start', { index: list.indexOf(getCardElement(this)) });
    this.announcement = this.i18n.message('cardPickedUp', {
      title: getCardHost(this).displayName(),
      position: list.indexOf(getCardElement(this)) + 1,
      total: list.length,
    });
  };

  protected readonly onDragOver = (event: DragEvent): void => {
    const source = CardStaticApiBase.dragSource;
    if (!source || !getCardHost(this).canDropOn(source)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropEdge = getCardHost(this).edgeOf(event);
  };

  protected readonly onDragLeave = (): void => onDragLeave(getCardHost(this));

  protected readonly onDrop = (event: DragEvent): void => {
    const source = CardStaticApiBase.dragSource;
    if (!source || !getCardHost(this).canDropOn(source)) return;
    event.preventDefault();
    const edge = this.dropEdge || getCardHost(this).edgeOf(event);
    this.dropEdge = '';
    const list = getCardHost(this).siblings();
    const others = list.filter((card) => card !== source);
    const to = dropIndex(others.indexOf(getCardElement(this)), edge);
    const from = list.indexOf(source);
    getCardHost(source).finishDrag();
    getCardHost(source).moveTo(from, to, 'pointer');
  };

  protected readonly onDragEnd = (): void => onDragEnd(getCardHost(this));

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    if (name === 'selected') this.selectedAt = ++CardStaticApiBase.stamp;
    super.requestUpdate(name, oldValue, options);
  }
}
