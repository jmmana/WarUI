/** What the designer shows that is not part of its public API; each set redraws it. */
import type { WorkflowProblem } from '@warlockcode/warui-core/workflow-designer/types';

export class DesignerUi {
  #isNarrow = false;
  #connectingFrom: string | null = null;
  #connection: string | null = null;
  #problems: readonly WorkflowProblem[] = [];

  constructor(private readonly redraw: () => void) {}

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
