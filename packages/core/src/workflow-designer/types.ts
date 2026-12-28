/** Public JSON shapes of the workflow designer. */
import type {
  WorkflowArrangeOptions,
  WorkflowSnapOptions,
} from './types-manipulation.js';

export type * from './types-manipulation.js';

/** What a step does in the flow. */
export type WorkflowStepKind =
  'start' | 'end' | 'action' | 'decision' | 'split' | 'join' | 'loop';

/** One way out of a step: the only one, or a named branch. */
export interface WorkflowPort {
  readonly id: string;
  readonly label?: string;
}

/** One field of the properties of a step type. */
export interface WorkflowField {
  readonly label?: string;
  /** `text` by default. */
  readonly type?: 'text' | 'multiline' | 'number' | 'boolean' | 'select';
  readonly description?: string;
  readonly options?: readonly (
    string | number | { readonly value: unknown; readonly label: string }
  )[];
  readonly required?: boolean;
  readonly readOnly?: boolean;
  readonly hidden?: boolean;
  /** Lower numbers come first; fields without it keep their order. */
  readonly order?: number;
  readonly min?: number;
  readonly max?: number;
  readonly pattern?: string;
  /** The value of a new step. */
  readonly defaultValue?: unknown;
  /** Shows the field only while this returns true for the step's properties. */
  readonly visibleWhen?: (
    properties: Readonly<Record<string, unknown>>,
  ) => boolean;
  /** Returns a message when the value is not valid. */
  readonly validate?: (
    value: unknown,
    properties: Readonly<Record<string, unknown>>,
  ) => string | null | undefined;
}

/** A drawing on a 24 × 24 grid, such as a `war-icon` glyph. */
export interface WorkflowIcon {
  readonly path: string;
  /** Mirrored in right-to-left pages. */
  readonly directional?: boolean;
}

/** A kind of step that an application offers. */
export interface WorkflowStepType {
  readonly id: string;
  /** The built-in types without a label take a translated one. */
  readonly label?: string;
  /** An icon glyph, or a short text drawn beside the label. */
  readonly icon?: WorkflowIcon | string;
  /** Heading of the palette group. */
  readonly category?: string;
  /** `action` by default. */
  readonly kind?: WorkflowStepKind;
  /** How many connections may arrive; 0 means none. Unlimited by default. */
  readonly inputs?: number;
  /** The ways out. One unnamed way out by default. */
  readonly outputs?: readonly WorkflowPort[];
  /** The properties of the step, by key. */
  readonly properties?: Readonly<Record<string, WorkflowField>>;
}

export interface WorkflowPoint {
  readonly x: number;
  readonly y: number;
}

export type WorkflowDirection = 'left' | 'right' | 'up' | 'down';

export interface WorkflowStep {
  readonly id: string;
  /** The `id` of a step type. */
  readonly type: string;
  readonly label?: string;
  readonly properties?: Readonly<Record<string, unknown>>;
  /** Branch names of this step; they replace the outputs of its type. */
  readonly branches?: readonly WorkflowPort[];
  /** The step that contains this one, such as a sub-process. */
  readonly parent?: string;
  /** True hides the steps it contains; connections to them end on it. */
  readonly collapsed?: boolean;
  /** Where the user put the step; without it the layout places it. */
  readonly position?: WorkflowPoint;
  /** True keeps it where it is: no drag, nudge or move. */
  readonly locked?: boolean;
  /** Stacking order among the steps of one container; 0 by default. */
  readonly zIndex?: number;
  /** False keeps the user and `deleteElements()` from removing the step. */
  readonly deletable?: boolean;
  /** False keeps it out of the selection. */
  readonly selectable?: boolean;
}

export interface WorkflowConnection {
  readonly id: string;
  /** Null after its step was deleted with the `detach` policy. */
  readonly from: string | null;
  readonly to: string | null;
  /** The output or branch it leaves from; the first one by default. */
  readonly output?: string;
  /** False keeps the user and `deleteElements()` from removing the connection. */
  readonly deletable?: boolean;
  /** False keeps it out of the selection. */
  readonly selectable?: boolean;
}

/** The whole flow, as plain JSON. */
export interface WorkflowValue {
  readonly steps: readonly WorkflowStep[];
  readonly connections: readonly WorkflowConnection[];
}

export type WorkflowRunStatus =
  'pending' | 'running' | 'done' | 'failed' | 'skipped';

export type WorkflowProblemCode =
  | 'missingStart'
  | 'manyStarts'
  | 'missingEnd'
  | 'unreachable'
  | 'danglingBranch'
  | 'invalidConnection'
  | 'cycle'
  | 'unknownType'
  | 'duplicateId'
  | 'fewBranches'
  | 'property';

export interface WorkflowProblem {
  readonly code: WorkflowProblemCode;
  readonly severity: 'error' | 'warning';
  readonly stepId?: string;
  readonly connectionId?: string;
  /** Name of the branch or property the problem is about. */
  readonly name?: string;
  /** A message from the field's own `validate`. */
  readonly detail?: string;
}

/** Why the value changes. */
export type WorkflowChangeReason =
  | 'add'
  | 'remove'
  | 'update'
  | 'connect'
  | 'disconnect'
  | 'paste'
  | 'cut'
  | 'rename'
  | 'move'
  | 'undo'
  | 'redo';

/** What happens to the connections of a deleted step. */
export type WorkflowDanglingEdgePolicy =
  'cascade' | 'bridge' | 'block' | 'detach';

/** Which neighbours the `bridge` policy joins when there are several. */
export type WorkflowBridgeStrategy = 'all-pairs' | 'first-only' | 'prompt';

export type WorkflowLabelTrigger = 'dblclick' | 'f2' | 'enter';

export interface WorkflowLabelEditing {
  readonly enabled?: boolean;
  /** `dblclick` and `f2` by default. */
  readonly trigger?: WorkflowLabelTrigger | readonly WorkflowLabelTrigger[];
  readonly multiline?: boolean;
  readonly maxLength?: number;
  /** True by default; false discards the text when the field loses the focus. */
  readonly commitOnBlur?: boolean;
}

export type WorkflowShortcut =
  'undo' | 'redo' | 'copy' | 'paste' | 'cut' | 'delete';

/** `user` for clicks and keys, `api` for methods of the application. */
export type WorkflowSelectionSource = 'user' | 'api';
export type WorkflowModifierAction = 'add' | 'toggle';

export interface WorkflowOptions
  extends WorkflowSnapOptions, WorkflowArrangeOptions {
  /** False takes the arrows, `l` and Enter away from the focused step. */
  readonly keyboardNavigation?: boolean;
  /**
   * What moves the focus: the nearest step in the direction of the arrow (the
   * default), the connections, or Tab in document order.
   */
  readonly navigationMode?: 'spatial' | 'graph-order' | 'tab-order';
  /** False hides the ring around the focused step. */
  readonly showFocusRing?: boolean;
  /** False makes clicks and keys select nothing. */
  readonly selectable?: boolean;
  /** False keeps the selection on a click on the empty canvas. */
  readonly clearOnCanvasClick?: boolean;
  /** False keeps one element at most. */
  readonly multiSelect?: boolean;
  /** What Shift, Control and Command do to a click. */
  readonly modifierMap?: Partial<
    Record<'shift' | 'ctrl' | 'meta', WorkflowModifierAction>
  >;
  /** Whose modifier keys are used; `auto` reads the browser. */
  readonly platform?: 'auto' | 'mac' | 'pc';
  /**
   * What `selectAll` and `invertSelection` work on: everything that is shown,
   * the steps beside the selected one (or inside it, when it contains steps),
   * or everything shown without the connections.
   */
  readonly selectAllScope?: 'diagram' | 'container' | 'nodes-only';
  readonly keyBindings?: Partial<
    Record<
      'selectAll' | 'invertSelection' | 'clearSelection',
      string | readonly string[]
    >
  >;
  /** Keys such as `mod+x`, where `mod` is Control or Command. */
  readonly keyboardShortcuts?: Partial<
    Record<WorkflowShortcut, string | readonly string[]>
  >;
  /** Without one, a step with one way in and one out has its neighbours joined. */
  readonly danglingEdgePolicy?: WorkflowDanglingEdgePolicy;
  readonly bridgeStrategy?: WorkflowBridgeStrategy;
  readonly labelEditing?: WorkflowLabelEditing;
  /** False keeps steps from being dragged. */
  readonly draggable?: boolean;
  /** How far the pointer goes before a press is a drag; 4 by default. */
  readonly dragThreshold?: number;
  /** False reroutes the connections only when a drag ends. */
  readonly liveRerouting?: boolean;
  /** How far Alt and an arrow move; 1 by default. */
  readonly nudgeStep?: number;
  /** With Shift too; 10 by default. */
  readonly nudgeStepLarge?: number;
  /** True takes a nudge to the next line of the grid. */
  readonly nudgeUsesGrid?: boolean;
  /** True lets a drag on the empty canvas draw a rectangle that selects. */
  readonly marquee?: boolean;
  /** `contain` takes only what is fully inside; `intersect`, the default, any overlap. */
  readonly marqueeMode?: 'contain' | 'intersect';
  /** The key that adds the rectangle to the selection; Shift by default. */
  readonly marqueeModifier?: 'shift' | 'ctrl' | 'meta' | 'alt';
  /** False leaves the connections out of the rectangle. */
  readonly marqueeEdges?: boolean;
  /**
   * True keeps a drag for moving the canvas; the rectangle then needs the
   * modifier key. With `marquee`, false by default.
   */
  readonly panOnDrag?: boolean;
  readonly clipboard?: {
    /** How far a paste lands from what was copied; 24 and 24 by default. */
    readonly pasteOffset?: WorkflowPoint;
    /** False keeps every paste at one offset; by default each goes further. */
    readonly cascade?: boolean;
    /** Names a pasted step; a taken id gets a number. */
    readonly idGenerator?: (originalId: string, type: string) => string;
  };
  readonly history?: {
    /** False records nothing, so there is nothing to undo. */
    readonly enabled?: boolean;
    /** Replaces the label of an entry. */
    readonly describe?: (entry: WorkflowHistoryEntry) => string;
  };
}

/** One edit of the history, as a read-only copy. */
export interface WorkflowHistoryEntry {
  readonly id: string;
  readonly label: string;
  /** The reason of the change, or `transaction`. */
  readonly type: WorkflowChangeReason | 'transaction';
  /** Milliseconds since 1970. */
  readonly timestamp: number;
  /** Steps and connections the edit added, removed or changed. */
  readonly affectedIds: readonly string[];
  /** False for an entry on the redo stack. */
  readonly isApplied: boolean;
}

/** What a deletion did. */
export interface WorkflowDeletionResult {
  readonly nodeIds: readonly string[];
  readonly edgeIds: readonly string[];
  /** Ids that may not be deleted. */
  readonly skippedIds: readonly string[];
  readonly unknownIds: readonly string[];
}
