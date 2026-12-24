import {
  createHistoryEngine,
  type HistoryEngine,
} from '@warlockcode/warui-core/grid/history-engine';
import { GanttFormat } from './gantt-format.js';
import type { WarGanttDependency, WarGanttTask } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

interface Snapshot {
  tasks: readonly WarGanttTask[];
  dependencies: readonly WarGanttDependency[];
}

interface Step {
  before: Snapshot;
  after: Snapshot;
}

/** Undo and redo of one chart, over whole task and link lists. */
export class GanttHistory {
  readonly #engine: HistoryEngine = createHistoryEngine();
  /** The lists this history last left on the chart. */
  #applied: Snapshot | undefined;
  #target: Snapshot | undefined;
  /** The step the engine last handed back. */
  #step: Step | undefined;
  #isLinksLocked = false;
  /** The lists before a batch, while one runs. */
  #batch: Snapshot | undefined;

  constructor(readonly host: WarGanttChart) {
    // Changes made while off are not recorded, so nothing older may stay.
    host.addController({ hostUpdate: () => this.#syncState() });
    const read = (step: Step, target: Snapshot) => {
      this.#step = step;
      this.#target = target;
    };
    this.#engine.register<Step>('edit', {
      undo: (step) => read(step, step.before),
      redo: (step) => read(step, step.after),
    });
  }

  /** Before a picture: forgets when off, and tells when links get locked. */
  #syncState(): void {
    if (this.#setOff()) return;
    const isLocked = this.host.readOnlyLinks;
    if (isLocked === this.#isLinksLocked) return;
    this.#isLinksLocked = isLocked;
    if (this.#engine.canUndo() || this.#engine.canRedo()) this.#emitChange();
  }

  /**
   * True when there is a step to take. A step that changes links waits while
   * `readOnlyLinks` is on, unless forced.
   */
  #hasStep(action: 'undo' | 'redo', isForced = false): boolean {
    const engine = this.#engine;
    if (action === 'undo' ? !engine.canUndo() : !engine.canRedo()) return false;
    if (isForced || !this.host.readOnlyLinks) return true;
    // The engine only shows a step by taking it: take it and put it back.
    engine[action]();
    engine[action === 'undo' ? 'redo' : 'undo']();
    const { before, after } = this.#step!;
    return before.dependencies === after.dependencies;
  }

  /** Forgets everything when the application has replaced the data. */
  #syncData(): void {
    const applied = this.#applied;
    const { tasks, dependencies } = this.host;
    if (!applied) return;
    if (applied.tasks === tasks && applied.dependencies === dependencies)
      return;
    this.#applied = undefined;
    this.#engine.clear();
  }

  get isBatching(): boolean {
    return !!this.#batch;
  }

  /** Forgets every step while `undoRedo` is off. */
  #setOff(): boolean {
    if (this.host.undoRedo) return false;
    const had = this.#engine.canUndo() || this.#engine.canRedo();
    this.#engine.clear();
    if (had) this.#emitChange();
    return true;
  }

  canApply(action: 'undo' | 'redo', isForced = false): boolean {
    if (this.#setOff()) return false;
    this.#syncData();
    return this.#hasStep(action, isForced);
  }

  /** Assigns new lists to the chart and remembers the old ones. */
  applyData(next: Partial<Snapshot>): void {
    this.#syncData();
    const { tasks, dependencies } = this.host;
    const before = { tasks, dependencies };
    this.#applyRecord(before, { ...before, ...next });
  }

  /**
   * Asks the application with a cancelable event, then applies. The old lists
   * are read first, so a listener may assign the new ones itself.
   */
  applyEvent(name: string, detail: object, next: Partial<Snapshot>): boolean {
    return this.applyEvents([[name, detail]], next);
  }

  /** The same for a change told by more than one event, as one step. */
  applyEvents(
    events: readonly (readonly [string, object])[],
    next: Partial<Snapshot>,
  ): boolean {
    this.#syncData();
    const { tasks, dependencies } = this.host;
    const before = { tasks, dependencies };
    const isAllowed = events.every(([name, detail]) =>
      this.host.emitEvent(name, detail, true),
    );
    if (!isAllowed) return false;
    this.#applyRecord(before, { ...before, ...next });
    return true;
  }

  #applyRecord(before: Snapshot, after: Snapshot): void {
    if (!this.#batch) this.#setRecord(before, after);
    this.#setData(after);
  }

  #setRecord(before: Snapshot, after: Snapshot): void {
    if (this.#setOff()) return;
    this.#engine.record<Step>('edit', { before, after });
    this.#emitChange();
  }

  #emitChange(): void {
    const canUndo = this.#hasStep('undo');
    const canRedo = this.#hasStep('redo');
    this.host.onHistoryChange?.({ canUndo, canRedo });
  }

  /**
   * Runs several changes as one step of undo. `finish` gives the tasks as the
   * whole batch leaves them.
   */
  applyBatch(
    run: () => void,
    finish: () => readonly WarGanttTask[] | undefined,
  ): void {
    if (this.#batch) return run();
    this.#syncData();
    const { tasks, dependencies } = this.host;
    const before = { tasks, dependencies };
    this.#batch = before;
    try {
      run();
    } finally {
      this.#batch = undefined;
      const tasks = finish();
      if (tasks) this.#setData({ tasks, dependencies: this.host.dependencies });
      const now = this.host;
      const after = { tasks: now.tasks, dependencies: now.dependencies };
      const isSame =
        before.tasks === after.tasks &&
        before.dependencies === after.dependencies;
      if (!isSame) this.#setRecord(before, after);
    }
  }

  #setData(data: Snapshot): void {
    this.#applied = data;
    this.host.tasks = data.tasks;
    this.host.dependencies = data.dependencies;
    this.host.requestUpdate();
  }

  /** Undoes or redoes one step, unless `war-history` is cancelled. */
  applyStep(action: 'undo' | 'redo', isForced = false): boolean {
    if (!this.canApply(action, isForced)) return false;
    this.#engine[action]();
    const target = this.#target!;
    if (!this.host.emitEvent('history', { action, ...target }, true)) {
      this.#engine[action === 'undo' ? 'redo' : 'undo']();
      return false;
    }
    this.#setData(target);
    this.#emitChange();
    const fmt = new GanttFormat(this.host.languageTag);
    handleAnnounce(
      this.host,
      fmt.text(action === 'undo' ? 'Undone' : 'Redone'),
    );
    return true;
  }
}

const histories = new WeakMap<WarGanttChart, GanttHistory>();

/** The history of a chart, created on its first edit. */
export function getHistory(host: WarGanttChart): GanttHistory {
  let history = histories.get(host);
  if (!history) histories.set(host, (history = new GanttHistory(host)));
  return history;
}
