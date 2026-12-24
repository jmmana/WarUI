/** The properties of dependency links. */
import type { PropertyDeclarations } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { WarGanttScheduleChange } from './gantt-option-types.js';
import type {
  WarGanttDependency,
  WarGanttLink,
  WarGanttLinkKeys,
  WarGanttLinkRule,
  WarGanttLinkType,
  WarGanttLinkValidation,
  WarGanttValidation,
  WarGanttCalendar,
  WarGanttTask,
} from './gantt-types.js';
import { GanttProperties } from './gantt-properties.js';

export class GanttLinkProperties extends GanttProperties {
  static override properties: PropertyDeclarations = {
    linkTypes: { attribute: false },
    links: { attribute: false, noAccessor: true },
    showLinks: { attribute: false },
    linkIdField: { attribute: 'link-id-field' },
    showLagLabels: { type: Boolean, attribute: 'show-lag-labels' },
    formatLag: { attribute: false },
    linkDrawing: { attribute: false },
    showConnectorHandles: { attribute: 'show-connector-handles' },
    linkSelection: { attribute: false },
    selectedLinkId: { attribute: 'selected-link-id' },
    linkContextMenu: { type: Boolean, attribute: 'link-context-menu' },
    confirmLinkDelete: { attribute: false },
    onLinkCreate: { attribute: false },
    onLinkSelect: { attribute: false },
    onLinkDeselect: { attribute: false },
    onBeforeLinkRemove: { attribute: false },
    onLinkRemove: { attribute: false },
    onBeforeLinkAdd: { attribute: false },
    onLinkAdd: { attribute: false },
    cycleDetection: { attribute: false },
    allowCycles: { type: Boolean, attribute: 'allow-cycles' },
    onCycleDetected: { attribute: false },
    onTasksRescheduled: { attribute: false },
    canLinkFrom: { attribute: false },
    canLinkTo: { attribute: false },
    isLinkEditable: { attribute: false },
    isLinkDeletable: { attribute: false },
    readOnlyLinks: { type: Boolean, attribute: 'read-only-links' },
    undoRedo: { attribute: false },
    onHistoryChange: { attribute: false },
    collapsedLinkMode: { attribute: 'collapsed-link-mode' },
    showMergedLinkCount: { attribute: false },
    validateLink: { attribute: false },
    linkValidationMessage: { attribute: false },
    onLinkValidate: { attribute: false },
    keyboardLinking: { attribute: false },
    linkKeyBindings: { attribute: false },
    linkRouting: { attribute: 'link-routing' },
    linkCornerRadius: { type: Number, attribute: 'link-corner-radius' },
    linkArrowSize: { type: Number, attribute: 'link-arrow-size' },
    linkStubLength: { type: Number, attribute: 'link-stub-length' },
    calendar: { attribute: false },
    defaultLagMode: { attribute: 'default-lag-mode' },
    linkClass: { attribute: false },
    cycleLinkClass: { attribute: 'cycle-link-class' },
    onDependencyIssues: { attribute: false },
    offscreenLinkIndicators: {
      type: Boolean,
      attribute: 'offscreen-link-indicators',
    },
    predecessorsColumn: { type: Boolean, attribute: 'predecessors-column' },
    predecessorIdMode: { attribute: 'predecessor-id-mode' },
  };

  /** Kinds of link the user can create. */
  declare linkTypes: readonly WarGanttLinkType[];
  /** `false` hides the connectors; the dependencies stay. */
  declare showLinks: boolean;
  /**
   * Field of a dependency that holds its id. Without one the id is `from-to`,
   * with a `-` inside a task id written `%2D`.
   */
  declare linkIdField: string;
  /** Writes `+3d` or `-2d` on the connectors with a lag or a lead. */
  declare showLagLabels: boolean;
  /** The text of a lag label instead of `+3d`. */
  declare formatLag:
    ((lag: number, link: WarGanttDependency) => string) | undefined;
  /** `false` takes away the connectors that draw a link by dragging. */
  declare linkDrawing: boolean;
  /** `always` keeps the connectors of every bar in sight. */
  declare showConnectorHandles: 'hover' | 'always';
  /** `false` leaves the links out of reach of the pointer. */
  declare linkSelection: boolean;
  /** Id of the selected link; `selectLink()` also scrolls to it. */
  declare selectedLinkId: string;
  /** A menu with "Delete link" on a secondary click of a link. */
  declare linkContextMenu: boolean;
  /** Asks before the user removes a link: `true`, or your own question. */
  declare confirmLinkDelete:
    boolean | ((link: WarGanttLink) => boolean | Promise<boolean>);
  /** A link was added. */
  declare onLinkCreate: ((link: WarGanttLink) => void) | undefined;
  declare onLinkSelect: ((link: WarGanttLink) => void) | undefined;
  declare onLinkDeselect: ((link: WarGanttLink) => void) | undefined;
  /** Return `false` to keep the link. */
  declare onBeforeLinkRemove:
    ((link: WarGanttLink) => boolean | void) | undefined;
  declare onLinkRemove: ((link: WarGanttLink) => void) | undefined;
  /** Return `false` to refuse a link, or another link to add instead. */
  declare onBeforeLinkAdd:
    ((link: WarGanttLink) => WarGanttLink | boolean | void) | undefined;
  declare onLinkAdd: ((link: WarGanttLink) => void) | undefined;
  /**
   * `false` stops looking for loops when a link is added: a loop is then stored
   * but neither drawn nor scheduled, unless `allowCycles` is on.
   */
  declare cycleDetection: boolean;
  /** Adds a link that closes a loop, drawn as a warning. */
  declare allowCycles: boolean;
  /** The task ids of a loop a new link closes, the first one again at the end. */
  declare onCycleDetected: ((path: string[]) => void) | undefined;
  /** The tasks automatic scheduling moved, all in one call. */
  declare onTasksRescheduled:
    ((changes: WarGanttScheduleChange[]) => void) | undefined;
  declare canLinkFrom: ((task: WarGanttTask) => boolean) | undefined;
  declare canLinkTo: ((task: WarGanttTask) => boolean) | undefined;
  declare isLinkEditable: ((link: WarGanttLink) => boolean) | undefined;
  declare isLinkDeletable: ((link: WarGanttLink) => boolean) | undefined;
  /**
   * No link can be added, changed or removed. `undo()` and `redo()` leave a
   * step that changes links in the history; steps of tasks only still work.
   */
  declare readOnlyLinks: boolean;
  /** `false` keeps no history. */
  declare undoRedo: boolean;
  declare onHistoryChange:
    ((state: { canUndo: boolean; canRedo: boolean }) => void) | undefined;
  /** @internal */
  cyclePath: string[] | undefined;
  /**
   * Links of tasks under a closed summary: `reroute` draws them to the summary,
   * `merge` draws one for each pair of rows, `hide` leaves them out.
   */
  declare collapsedLinkMode: 'reroute' | 'merge' | 'hide';
  /** `false` takes the number off a merged connector. */
  declare showMergedLinkCount: boolean;
  /**
   * Your own rule for a new or changed link: `false` or the reason refuses it.
   * A call with `force` skips it, and one that throws refuses.
   */
  declare validateLink: WarGanttLinkRule | undefined;
  /** The text of a refusal: fixed, or made from the reason. */
  declare linkValidationMessage:
    string | ((reason: string, link: WarGanttLink) => string) | undefined;
  /** What was decided about each link that was checked. */
  declare onLinkValidate:
    ((detail: WarGanttLinkValidation) => void) | undefined;
  /** `false` takes away making and walking links with keys. */
  declare keyboardLinking: boolean;
  /** Other keys for the link actions, as `l` or `Alt+ArrowDown`. */
  declare linkKeyBindings: Partial<WarGanttLinkKeys> | undefined;
  /** The shape of the connectors. */
  declare linkRouting: 'orthogonal' | 'straight' | 'curved';
  /** Pixels of the rounded corners of `orthogonal` links; 0 is sharp. */
  declare linkCornerRadius: number;
  /** Length of an arrowhead in pixels. */
  declare linkArrowSize: number;
  /** Pixels a link runs out of a bar before it turns. */
  declare linkStubLength: number;

  /** Days without work; it wins over `nonWorkingDays` and `holidays`. */
  declare calendar: WarGanttCalendar | undefined;
  /** How the lag of a link without `lagMode` is counted. */
  declare defaultLagMode: 'working' | 'elapsed';
  /**
   * More classes for one connector. Each has `war-gantt-link--fs` (or `ss`,
   * `ff`, `sf`) already. Colour with `--war-gantt-link-color` or, by type,
   * `--war-gantt-link-fs-color`; `--war-gantt-link-width` is 1.5 and
   * `--war-gantt-link-dash` is `none`.
   */
  declare linkClass:
    ((link: WarGanttLink) => string | string[] | undefined) | undefined;
  /** One more class for the connectors of a loop. */
  declare cycleLinkClass: string;
  /**
   * The loops of the dependencies, when the data has some and when they
   * change. Setting it marks them, as `validateDependencies()` does.
   */
  declare onDependencyIssues:
    ((result: WarGanttValidation) => void) | undefined;
  /** A button at the edge for each link whose other end is scrolled away. */
  declare offscreenLinkIndicators: boolean;
  /**
   * Shows the `predecessors` column as text such as `3FS+2d, 5SS`, typed in
   * with Enter or a double click.
   */
  declare predecessorsColumn: boolean;
  /**
   * What the text calls a task: `rowNumber`, its position in the whole task
   * list (rows under a closed summary count too), or its `id`.
   */
  declare predecessorIdMode: 'rowNumber' | 'id';
  /** @internal The text of a predecessors cell, when it is typed. */
  predecessorText: ((id: string) => string) | undefined;
  /** @internal What the links add to the description of a row. */
  linkNote: ((node: GanttNode) => string) | undefined;

  constructor() {
    super();
    this.linkTypes = ['FS', 'SS', 'FF', 'SF'];
    this.showLinks = true;
    this.linkIdField = 'id';
    this.showLagLabels = false;
    this.linkDrawing = true;
    this.showConnectorHandles = 'hover';
    this.linkSelection = true;
    this.selectedLinkId = '';
    this.linkContextMenu = false;
    this.confirmLinkDelete = false;
    this.cycleDetection = true;
    this.allowCycles = false;
    this.readOnlyLinks = false;
    this.undoRedo = true;
    this.collapsedLinkMode = 'reroute';
    this.showMergedLinkCount = true;
    this.keyboardLinking = true;
    this.linkRouting = 'orthogonal';
    this.linkCornerRadius = 4;
    this.linkArrowSize = 6;
    this.linkStubLength = 10;
    this.defaultLagMode = 'working';
    this.cycleLinkClass = '';
    this.offscreenLinkIndicators = false;
    this.predecessorsColumn = false;
    this.predecessorIdMode = 'rowNumber';
  }

  /** The dependencies as links with `source` and `target`. */
  get links(): readonly WarGanttLink[] {
    return this.dependencies.map((link) => ({
      ...link,
      source: link.from,
      target: link.to,
    }));
  }

  set links(links: readonly WarGanttLink[] | undefined) {
    // A wrapper that was given no `links` must not remove the dependencies.
    if (!links) return;
    this.dependencies = links.map(({ source, target, ...link }) => ({
      ...link,
      from: source,
      to: target,
    }));
  }
}
