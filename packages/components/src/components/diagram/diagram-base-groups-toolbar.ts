import { type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseForm } from './diagram-base-form.js';
import { clientToModel, collapseAllGroups, updateCollapseGroup, expandAllGroups, expandGroup, focusedItem, getToken, modelToClient, onFrameFocusIn, handleToolbarFocusIn, handleToolbarKeyDown, setTheme, toggleGroup } from './diagram-groups-toolbar.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseGroupsToolbar extends DiagramBaseForm {
  /** Collapses a group; selected descendants hand the selection to the group. */
  collapseGroup(id: string): void { updateCollapseGroup(getDiagramHost(this), id); }

  /** Expands a group; the children return exactly where they were. */
  expandGroup(id: string): void { expandGroup(getDiagramHost(this), id); }

  toggleGroup(id: string): void { toggleGroup(getDiagramHost(this), id); }

  collapseAllGroups(): void { collapseAllGroups(getDiagramHost(this)); }

  expandAllGroups(): void { expandAllGroups(getDiagramHost(this)); }

  clientToModel(point: DiagramPoint): DiagramPoint | null { return clientToModel(getDiagramHost(this), point); }

  modelToClient(point: DiagramPoint): DiagramPoint | null { return modelToClient(getDiagramHost(this), point); }

  /** Switches the built-in theme. Only token values change: nothing is laid out again. */
  setTheme(theme: string): void { setTheme(getDiagramHost(this), theme); }

  /** The resolved value of `--war-diagram-<name>` on the diagram root. */
  getToken(name: string): string { return getToken(getDiagramHost(this), name); }

  private handleToolbarFocusInEvent = (event: FocusEvent): void => handleToolbarFocusIn(getDiagramHost(this), event);

  private handleToolbarKeyDownEvent = (event: KeyboardEvent): void => handleToolbarKeyDown(getDiagramHost(this), event);

  /** The id of the node or connector that has keyboard focus, if any. */
  get focusedItem(): string | undefined { return focusedItem(getDiagramHost(this)); }

  private onFrameFocusIn = (event: FocusEvent): void => onFrameFocusIn(getDiagramHost(this), event);
}
