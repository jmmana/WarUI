export interface MdSnapshot {
  text: string;
  start: number;
  end: number;
}

/** Linear snapshot history shared by every mode. Mode switches never record entries. */
export class MdHistory {
  #stack: MdSnapshot[] = [];
  #index = -1;
  #group = '';
  max = 200;

  reset(snapshot: MdSnapshot): void {
    this.#stack = [snapshot];
    this.#index = 0;
    this.#group = '';
  }

  get depth(): number {
    return Math.max(0, this.#stack.length - 1);
  }

  get index(): number {
    return this.#index;
  }

  get current(): MdSnapshot | undefined {
    return this.#stack[this.#index];
  }

  canUndo(): boolean {
    return this.#index > 0;
  }

  canRedo(): boolean {
    return this.#index >= 0 && this.#index < this.#stack.length - 1;
  }

  /** Records a new state. Records with the same non-empty group merge into one undo step. */
  record(snapshot: MdSnapshot, group = ''): boolean {
    if (this.#index < 0) {
      this.reset(snapshot);
      return true;
    }
    if (this.#stack[this.#index]!.text === snapshot.text) {
      this.#stack[this.#index] = snapshot;
      return false;
    }
    const merge =
      group !== '' &&
      group === this.#group &&
      this.#index === this.#stack.length - 1 &&
      this.#index > 0;
    this.#stack.length = this.#index + 1;
    if (merge) this.#stack[this.#index] = snapshot;
    else {
      this.#stack.push(snapshot);
      this.#index++;
    }
    this.#group = group;
    while (this.#stack.length > this.max + 1) {
      this.#stack.shift();
      this.#index--;
    }
    return true;
  }

  /** A copy of the history, for a change that may be rolled back. */
  save(): { stack: MdSnapshot[]; index: number } {
    return { stack: [...this.#stack], index: this.#index };
  }

  load(saved: { stack: MdSnapshot[]; index: number }): void {
    this.#stack = [...saved.stack];
    this.#index = saved.index;
    this.#group = '';
  }

  breakGroup(): void {
    this.#group = '';
  }

  undo(): MdSnapshot | undefined {
    if (!this.canUndo()) return undefined;
    this.#group = '';
    return this.#stack[--this.#index];
  }

  redo(): MdSnapshot | undefined {
    if (!this.canRedo()) return undefined;
    this.#group = '';
    return this.#stack[++this.#index];
  }
}
