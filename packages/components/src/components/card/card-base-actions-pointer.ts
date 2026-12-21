import { CardStaticApiBase } from './card-base-static-api.js';
import { getActionable, getLinkTarget, handleGuard, handleKey, handleClick, handleAuxClick, handleFocus, handlePointerDown, handlePointerMove, handlePressCancel, handleContextMenu } from './card-input-events.js';
import { getCardHost, getCardElement } from './card-host.js';
import { handleDragLeave, handleDragEnd } from './card-input-events.js';
import { dropIndex } from './card-interaction.js';
import type { PropertyDeclaration } from 'lit';
import { CardPointerStateBase } from './card-base-pointer-state.js';
import { renderName, getEdgeOf } from './card-announce-format-menu.js';

/** Holds the action, keyboard, click, pointer, context menu and drag handling of the card. */
export class CardActionsPointerBase extends CardPointerStateBase {
  /** A card that reacts to click and keyboard activation. */
  protected get actionable(): boolean {
    return getActionable(getCardHost(this));
  }

  protected get linkTarget(): string {
    return getLinkTarget(getCardHost(this));
  }

  protected readonly guard = (event: Event): void =>
    handleGuard(getCardHost(this), event);

  protected readonly onKey = (event: KeyboardEvent): void =>
    handleKey(getCardHost(this), event);

  protected readonly onClick = (event: MouseEvent): void =>
    handleClick(getCardHost(this), event);

  protected readonly onAuxClick = (event: MouseEvent): void =>
    handleAuxClick(getCardHost(this), event);

  protected readonly onFocus = (): void => handleFocus(getCardHost(this));

  protected readonly onPointerDown = (event: PointerEvent): void =>
    handlePointerDown(getCardHost(this), event);

  protected readonly onPointerMove = (event: PointerEvent): void =>
    handlePointerMove(getCardHost(this), event);

  protected readonly cancelPress = (): void => handlePressCancel(getCardHost(this));

  protected readonly onContextMenu = (event: MouseEvent): void =>
    handleContextMenu(getCardHost(this), event);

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
      title: renderName(getCardHost(this)),
      position: list.indexOf(getCardElement(this)) + 1,
      total: list.length,
    });
  };

  protected readonly onDragOver = (event: DragEvent): void => {
    const source = CardStaticApiBase.dragSource;
    if (!source || !getCardHost(this).canDropOn(source)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropEdge = getEdgeOf(getCardHost(this), event);
  };

  protected readonly onDragLeave = (): void => handleDragLeave(getCardHost(this));

  protected readonly onDrop = (event: DragEvent): void => {
    const source = CardStaticApiBase.dragSource;
    if (!source || !getCardHost(this).canDropOn(source)) return;
    event.preventDefault();
    const edge = this.dropEdge || getEdgeOf(getCardHost(this), event);
    this.dropEdge = '';
    const list = getCardHost(this).siblings();
    const others = list.filter((card) => card !== source);
    const to = dropIndex(others.indexOf(getCardElement(this)), edge);
    const from = list.indexOf(source);
    getCardHost(source).finishDrag();
    getCardHost(source).moveTo(from, to, 'pointer');
  };

  protected readonly onDragEnd = (): void => handleDragEnd(getCardHost(this));

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    if (name === 'selected') this.selectedAt = ++CardStaticApiBase.stamp;
    super.requestUpdate(name, oldValue, options);
  }
}
