import type { WarContextMenuItem } from './context-menu-types.js';
import { WarDropdown } from '../dropdown/war-dropdown.js';

/** Private state shared by every part of the context menu. */
export abstract class ContextMenuBaseState extends WarDropdown {
  /** The last item whose `action` ran. */
  lastCommand = '';

  private contrastWarned = false;

  private pending = '';

  private undoStack?: { item: WarContextMenuItem; context: unknown };

  private readonly loadingChildren = new Set<string>();
}
