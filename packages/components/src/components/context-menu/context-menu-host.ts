import type { WarContextMenuItem } from './context-menu-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarContextMenu } from './war-context-menu.js';

/** Every private member the chain classes of the context-menu share. */
export interface ContextMenuHostInternals {
  contrastWarned: boolean;
  capture: (target: Element, data?: unknown) => void;
  bindOwnTriggers: () => void;
  bindDelegatedTrigger: () => void;
  bindContrastWarning: () => void;
  undoStack: { item: WarContextMenuItem; context: unknown; } | undefined;
  run: (item: WarContextMenuItem, action: ((context: unknown) => unknown) | undefined, context: unknown) => Promise<boolean>;
  pending: string;
  readonly loadingChildren: Set<string>;
}

/** The element with its private members visible to the base classes. */
export type ContextMenuHost = Pick<WarContextMenu, keyof WarContextMenu> & ContextMenuHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getContextMenuHost(element: WarElement): ContextMenuHost {
  return element as unknown as ContextMenuHost;
}
