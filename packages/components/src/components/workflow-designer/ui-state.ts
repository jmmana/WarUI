/** What the designer shows that is not part of its public API; each set redraws it. */
import type {
  WorkflowBounds,
  WorkflowPoint,
  WorkflowProblem,
} from '@warlockcode/warui-core/workflow-designer/types';

export class DesignerUi {
  #isNarrow = false;
  #connectingFrom: string | null = null;
  #connections: readonly string[] = [];
  #drag: { ids: readonly string[]; x: number; y: number } | null = null;
  /** The keys held when the pointer last went down on the canvas. */
  keys = { shiftKey: false, ctrlKey: false, metaKey: false };
  #problems: readonly WorkflowProblem[] = [];

  #notice = '';
  #editing: string | null = null;
  /** While true the element does not redraw. */
  inTransaction = false;

  constructor(private readonly redraw: () => void) {}

  /** What the last command could not do, or did besides. */
  get notice(): string {
    return this.#notice;
  }

  set notice(value: string) {
    if (value === this.#notice) return;
    this.#notice = value;
    this.redraw();
  }

  /** The step whose label is being edited. */
  get editing(): string | null {
    return this.#editing;
  }

  set editing(value: string | null) {
    if (value === this.#editing) return;
    this.#editing = value;
    this.redraw();
  }

  get isNarrow(): boolean {
    return this.#isNarrow;
  }

  set isNarrow(value: boolean) {
    if (value === this.#isNarrow) return;
    this.#isNarrow = value;
    this.redraw();
  }

  /** The step a connection is being drawn from. */
  get connectingFrom(): string | null {
    return this.#connectingFrom;
  }

  set connectingFrom(value: string | null) {
    if (value === this.#connectingFrom) return;
    this.#connectingFrom = value;
    this.redraw();
  }

  get selectedConnections(): readonly string[] {
    return this.#connections;
  }

  set selectedConnections(value: readonly string[]) {
    if (value.join('\n') === this.#connections.join('\n')) return;
    this.#connections = value;
    this.redraw();
  }

  /** The selected connection, when there is one: a new step is inserted in it. */
  get selectedConnection(): string | null {
    return this.#connections[0] ?? null;
  }

  #resized: { id: string; box: WorkflowBounds } | null = null;
  #resizing: string | null = null;

  #route: { id: string; waypoints: readonly WorkflowPoint[] } | null = null;

  /** The bend points a drag in progress shows. */
  get route(): { id: string; waypoints: readonly WorkflowPoint[] } | null {
    return this.#route;
  }

  set route(value: { id: string; waypoints: readonly WorkflowPoint[] } | null) {
    if (value === this.#route) return;
    this.#route = value;
    this.redraw();
  }

  /** The box a resize in progress shows. */
  get resized(): { id: string; box: WorkflowBounds } | null {
    return this.#resized;
  }

  set resized(value: { id: string; box: WorkflowBounds } | null) {
    if (value === this.#resized) return;
    this.#resized = value;
    this.redraw();
  }

  /** The step the arrows resize. */
  get resizing(): string | null {
    return this.#resizing;
  }

  set resizing(value: string | null) {
    if (value === this.#resizing) return;
    this.#resizing = value;
    this.redraw();
  }

  /** The steps being dragged and how far, in canvas units. */
  get drag(): { ids: readonly string[]; x: number; y: number } | null {
    return this.#drag;
  }

  set drag(value: { ids: readonly string[]; x: number; y: number } | null) {
    if (value === this.#drag) return;
    this.#drag = value;
    this.redraw();
  }

  get problems(): readonly WorkflowProblem[] {
    return this.#problems;
  }

  set problems(value: readonly WorkflowProblem[]) {
    this.#problems = value;
    this.redraw();
  }
}
