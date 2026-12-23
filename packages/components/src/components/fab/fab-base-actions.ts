import { FabActions } from './fab-actions-controller.js';
import { type WarFabActionItem, type PhysicalDirection } from './fab-dial.js';
import { close, toggle, openActions, closeActions, isOpen, hasActions, getTriggers, isBlocked } from './fab-open-state.js';
import { applyUndo, applyRetry, updatePermission } from './fab-actions-loading.js';
import { getShownLabel, getCurrentContext } from './fab-context.js';
import { type WarFabContext } from './fab-types.js';
import { getPhysicalDirection } from './fab-placement-state.js';
import { handleProgrammaticClick, handleClick, applyActivation, handleActionClick } from './fab-click.js';
import { WarElement } from '../../base/war-element.js';
import { getFabElement, getFabHost } from './fab-host.js';

/** Holds the open state, speed-dial actions, permission loading, click and context behavior of the FAB. */
export class FabActionsBase extends WarElement {
  private readonly work = new FabActions(getFabElement(this));

  private loaded: readonly object[] | undefined;

  private loading_: 'idle' | 'pending' | 'failed' = 'idle';

  private loadRun = 0;

  private isOpened = false;

  private isHeld = false;

  private isSwallowClick = false;

  private items: WarFabActionItem[] = [];

  private isHintOpen = false;

  /** Closes the dial; same as `hide()`. */
  close(): void { close(getFabHost(this)); }

  /** Opens or closes the dial without firing `war-open-change`. */
  toggle(): void { toggle(getFabHost(this)); }

  /** Cancels the undo window and fires `war-undo`; false when there is nothing to undo. */
  undoLast(): boolean { return applyUndo(getFabHost(this)); }

  /** Runs the failed activation again. */
  retry(): void { applyRetry(getFabHost(this)); }

  /** Asks `checkPermission` again, for example after the user's role changed. */
  refreshPermission(): void { updatePermission(getFabHost(this)); }

  /** The label in use: the current context's, otherwise `label`. */
  private get shownLabel(): string { return getShownLabel(getFabHost(this)); }

  private get currentContext(): WarFabContext | undefined { return getCurrentContext(getFabHost(this)); }

  /** Opens the dial without firing `war-open-change` (also in controlled mode). */
  show(): void { openActions(getFabHost(this)); }

  /** Closes the dial without firing `war-open-change` (also in controlled mode). */
  hide(): void { closeActions(getFabHost(this)); }

  /** True while the dial is expanded: `open`, enabled, and with at least one visible action. */
  get isOpen(): boolean { return isOpen(getFabHost(this)); }

  private get hasActions(): boolean { return hasActions(getFabHost(this)); }

  private get triggers() { return getTriggers(getFabHost(this)); }

  private get physicalDirection(): PhysicalDirection { return getPhysicalDirection(getFabHost(this)); }

  override click(): void { handleProgrammaticClick(getFabHost(this)); }

  private get blocked(): boolean { return isBlocked(getFabHost(this)); }

  private readonly handleClick = (event: MouseEvent): void => handleClick(getFabHost(this), event);

  /** Runs an action: opens a group, or fires `war-action` and then closes the dial when the rule says so. */
  private applyItemActivation(item: WarFabActionItem, level: number, keyboard: boolean,): void { applyActivation(getFabHost(this), item, level, keyboard); }

  private readonly handleActionClick = (item: WarFabActionItem, level: number, event: MouseEvent,): void => handleActionClick(getFabHost(this), item, level, event);
}
