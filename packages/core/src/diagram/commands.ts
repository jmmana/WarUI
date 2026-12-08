export interface DiagramCommand {
  execute(): void;
  undo(): void;
  label?: string;
}

export interface DiagramCommandStackOptions {
  limit?: number;
}

/** Executes commands and retains bounded undo/redo history. */
export class DiagramCommandStack {
  private readonly history: DiagramCommand[] = [];
  private cursor = 0;
  private readonly limit: number;

  constructor(options: DiagramCommandStackOptions = {}) {
    this.limit = options.limit ?? 100;
    if (!Number.isInteger(this.limit) || this.limit < 1)
      throw new RangeError('Command history limit must be a positive integer.');
  }

  get canUndo(): boolean {
    return this.cursor > 0;
  }

  get canRedo(): boolean {
    return this.cursor < this.history.length;
  }

  get undoLabel(): string | undefined {
    return this.history[this.cursor - 1]?.label;
  }

  execute(command: DiagramCommand): void {
    command.execute();
    this.history.splice(this.cursor);
    this.history.push(command);
    this.cursor = this.history.length;
    if (this.history.length > this.limit) {
      this.history.shift();
      this.cursor -= 1;
    }
  }

  undo(): boolean {
    if (!this.canUndo) return false;
    this.history[--this.cursor]?.undo();
    return true;
  }

  redo(): boolean {
    if (!this.canRedo) return false;
    this.history[this.cursor++]?.execute();
    return true;
  }

  clear(): void {
    this.history.length = 0;
    this.cursor = 0;
  }
}

export function createDiagramCommandStack(
  options?: DiagramCommandStackOptions,
): DiagramCommandStack {
  return new DiagramCommandStack(options);
}
