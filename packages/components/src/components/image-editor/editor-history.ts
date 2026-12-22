/** Undo and redo of edit states, on the history of the diagram engine. */
import {
  DiagramHistory,
  type DiagramHistoryCommand,
} from '@warlockcode/warui-core/diagram/history';
import type { ImageEditState } from '@warlockcode/warui-core/image-editor/state';

interface EditCommand extends DiagramHistoryCommand {
  next: ImageEditState;
}

/** The edit state with its past; `set` is told every change. */
export class EditHistory {
  #history = new DiagramHistory({ limit: 200 });

  constructor(private readonly set: (state: ImageEditState) => void) {}

  /** Records a change; changes with one merge key in quick succession are one. */
  push(
    previous: ImageEditState,
    next: ImageEditState,
    label: string,
    mergeKey?: string,
  ): void {
    const set = this.set;
    const command: EditCommand = {
      label,
      mergeKey,
      next,
      execute: () => set(command.next),
      undo: () => set(previous),
      merge: (other) => {
        command.next = (other as EditCommand).next;
        return true;
      },
    };
    this.#history.execute(command);
  }

  get canUndo(): boolean {
    return this.#history.canUndo;
  }

  get canRedo(): boolean {
    return this.#history.canRedo;
  }

  /** The label of the change undone, or `undefined` when there is none. */
  undo(): string | undefined {
    const entry = this.#history.list.filter((item) => item.applied).at(-1);
    return this.#history.undo() ? entry?.label : undefined;
  }

  /** The label of the change repeated, or `undefined` when there is none. */
  redo(): string | undefined {
    const entry = this.#history.list.find((item) => !item.applied);
    return this.#history.redo() ? entry?.label : undefined;
  }
}
