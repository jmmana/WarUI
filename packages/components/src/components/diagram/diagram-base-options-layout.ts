import { type DiagramRect } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseNodeView } from './diagram-base-node-view.js';
import { getDiagramHost } from './diagram-host.js';
import { canNavigateBack, canNavigateForward, fitView, getChildren, getContentBounds, getParent, isLocked, options, setOptions, setParent, updated } from './diagram-options-layout.js';

export class DiagramBaseOptionsLayout extends DiagramBaseNodeView {

  /**
   * Configuration in one object. Every key names a public property; unknown
   * keys are ignored with a console warning.
   */
  get options(): Record<string, unknown> | undefined { return options(getDiagramHost(this)); }

  set options(value: Record<string, unknown> | undefined) { setOptions(getDiagramHost(this), value); }

  /** Fits the whole diagram in view. */
  fitView(): void { fitView(getDiagramHost(this)); }

  /** Whether read-only mode blocks edits of this node (or of the canvas with no id). */
  isLocked(nodeId?: string): boolean { return isLocked(getDiagramHost(this), nodeId); }

  protected override updated(changed: Map<PropertyKey, unknown>): void { updated(getDiagramHost(this), changed); }

  get canNavigateBack(): boolean { return canNavigateBack(getDiagramHost(this)); }

  get canNavigateForward(): boolean { return canNavigateForward(getDiagramHost(this)); }

  getContentBounds(): DiagramRect | null { return getContentBounds(getDiagramHost(this)); }

  /** Ids of the nodes whose `parentId` is `groupId`. */
  getChildren(groupId: string): string[] { return getChildren(getDiagramHost(this), groupId); }

  /** Id of the group `id` belongs to, or undefined for a top-level node. */
  getParent(id: string): string | undefined { return getParent(getDiagramHost(this), id); }

  /**
   * Moves a node into a group, or to the top level with null. Throws when the
   * parent does not exist, is not a group, or sits inside the node.
   */
  setParent(id: string, parentId: string | null): void { setParent(getDiagramHost(this), id, parentId); }
}
