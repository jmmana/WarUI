import { type DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseForm } from './diagram-base-form.js';
import { clientToModel,collapseAllGroups,collapseGroup,entryItem,expandAllGroups,expandGroup,focusItem,focusedItem,getToken,modelToClient,onFrameFocusIn,onToolbarFocusIn,onToolbarKeyDown,setTheme,syncToolbarStops,tabStop,toggleGroup,toolbarControls } from './diagram-groups-toolbar.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseGroupsToolbar extends DiagramBaseForm {
  /** Collapses a group; selected descendants hand the selection to the group. */
  collapseGroup(id: string): void { collapseGroup(getDiagramHost(this), id); }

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

  private toolbarControls(): HTMLElement[] { return toolbarControls(getDiagramHost(this)); }

  /** The toolbar is one tab stop of its own; arrows move between controls. */
  private syncToolbarStops(): void { syncToolbarStops(getDiagramHost(this)); }

  private onToolbarFocusIn = (event: FocusEvent): void => onToolbarFocusIn(getDiagramHost(this), event);

  private onToolbarKeyDown = (event: KeyboardEvent): void => onToolbarKeyDown(getDiagramHost(this), event);

  /** The id of the node or connector that has keyboard focus, if any. */
  get focusedItem(): string | undefined { return focusedItem(getDiagramHost(this)); }

  /** The item Tab lands on: the remembered one, or the configured entry. */
  private entryItem(): string | undefined { return entryItem(getDiagramHost(this)); }

  private tabStop(id: string): string { return tabStop(getDiagramHost(this), id); }

  private focusItem(id: string | undefined, options?: FocusOptions): void { focusItem(getDiagramHost(this), id, options); }

  private onFrameFocusIn = (event: FocusEvent): void => onFrameFocusIn(getDiagramHost(this), event);
}
