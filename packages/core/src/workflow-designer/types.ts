/** Public JSON shapes of the workflow designer. */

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

export interface WorkflowStep {
  readonly id: string;
  /** The `id` of a step type. */
  readonly type: string;
  readonly label?: string;
  readonly properties?: Readonly<Record<string, unknown>>;
  /** Branch names of this step; they replace the outputs of its type. */
  readonly branches?: readonly WorkflowPort[];
}

export interface WorkflowConnection {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  /** The output or branch it leaves from; the first one by default. */
  readonly output?: string;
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
  | 'undo'
  | 'redo';
