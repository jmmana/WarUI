/** What the designer shows that is not part of its public API; each set redraws it. */
import type { WorkflowProblem } from '@warlockcode/warui-core/workflow-designer/types';

export class DesignerUi {
  #isNarrow = false;
  #connectingFrom: string | null = null;
  #connection: string | null = null;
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

  get selectedConnection(): string | null {
    return this.#connection;
  }

  set selectedConnection(value: string | null) {
    if (value === this.#connection) return;
    this.#connection = value;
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
