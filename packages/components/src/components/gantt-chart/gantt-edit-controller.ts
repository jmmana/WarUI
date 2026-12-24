import type { ReactiveController } from 'lit';
import { buildGanttGraph } from '@warlockcode/warui-core/gantt/graph';
import {
  clampProgress,
  type GanttNode,
} from '@warlockcode/warui-core/gantt/tree';
import { moveSpan, resizeSpan } from '@warlockcode/warui-core/gantt/span';
import type { GanttLinkType } from '@warlockcode/warui-core/gantt/types';
import { applyChange, applyLink, applyUnlink } from './gantt-commit.js';
import { getDates } from './gantt-cells.js';
import { GanttFormat } from './gantt-format.js';
import { createDrag } from './gantt-drag.js';
import type { GanttDraft } from './gantt-properties.js';
import { getData } from './gantt-state.js';
import type { GanttKeyPress } from './gantt-events.js';
import { focusCell } from './gantt-focus.js';
import { getHistory } from './gantt-history.js';
import {
  applyDelete,
  applyLevel,
  applyRename,
  createTask,
  openRename,
} from './gantt-structure.js';
import type {
  WarGanttChangeReason,
  WarGanttDependency,
} from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

const KEY_TYPES: Record<string, GanttLinkType> = {
  Enter: 'FS',
  '1': 'FS',
  '2': 'SS',
  '3': 'FF',
  '4': 'SF',
  l: 'FS',
  L: 'FS',
};

/** The editing behaviour of one chart. */
export class EditController implements ReactiveController {
  #selected: WarGanttDependency | undefined;
  /** Stops the drag in progress. */
  stopDrag: (() => void) | undefined;

  constructor(readonly host: WarGanttChart) {}

  addTask(afterId?: string): void {
    createTask(this.host, afterId || undefined);
  }

  deleteTask(id: string): void {
    applyDelete(this.host, id);
  }

  moveLevel(id: string, step: 1 | -1): void {
    applyLevel(this.host, id, step);
  }

  startRename(id: string): void {
    openRename(this.host, id);
  }

  /** Closes the name box, saving what was typed unless it was abandoned. */
  finishRename(id: string, typed?: string): void {
    if (this.host.renaming !== id) return;
    this.host.renaming = '';
    if (typed !== undefined) applyRename(this.host, id, typed);
  }

  canApply(action: 'undo' | 'redo'): boolean {
    return getHistory(this.host).canApply(action);
  }

  /** Undo or redo, keeping the focus on a row that still exists. */
  applyHistory(action: 'undo' | 'redo'): void {
    if (this.host.readonly || !getHistory(this.host).applyStep(action)) return;
    const row = this.host.activeRow();
    if (row && this.host.shadowRoot?.activeElement)
      focusCell(this.host, row.id, this.host.activeCol);
  }

  /** Puts the cursor in the name box once it is drawn. */
  updated(changed: Map<PropertyKey, unknown>): void {
    if (!changed.has('renaming') || !this.host.renaming) return;
    const input =
      this.host.renderRoot.querySelector<HTMLInputElement>('.rename');
    input?.focus({ preventScroll: true });
    input?.select();
  }

  hostDisconnected(): void {
    this.stopDrag?.();
  }

  /** The dates of a task as the pointer or a key would leave them. */
  computeDraft(
    node: GanttNode,
    reason: WarGanttChangeReason,
    amount: number,
  ): GanttDraft {
    const { calendar } = getData(this.host);
    const base = { id: node.id, progress: node.progress };
    const span = { start: node.start, end: node.end };
    if (reason === 'progress')
      return { ...base, ...span, progress: clampProgress(amount) };
    if (reason === 'move')
      return { ...base, ...moveSpan(calendar, span, amount) };
    const edge = reason === 'resize-start' ? 'start' : 'end';
    return { ...base, ...resizeSpan(calendar, span, edge, amount) };
  }

  /** The dates being dragged, as text. */
  formatDraft(fmt: GanttFormat): string {
    const { draft } = this.host;
    if (!draft) return '';
    const node = getData(this.host).model.byId.get(draft.id)!;
    const [start, end] = getDates({ ...node, ...draft });
    const dates =
      node.type === 'milestone'
        ? fmt.date(start)
        : fmt.text('BarDates', {
            start: fmt.date(start),
            end: fmt.date(end),
          });
    return `${dates} · ${fmt.percent(draft.progress)}`;
  }

  isSelected(dependency: WarGanttDependency): boolean {
    return this.#selected === dependency;
  }

  /** True when a link between two tasks neither repeats one nor closes a circle. */
  canLink(from: GanttNode, to: GanttNode): boolean {
    const { model } = getData(this.host);
    const added = { from: from.id, to: to.id };
    const graph = buildGanttGraph(model, [...this.host.dependencies, added]);
    return !graph.rejected.includes(added);
  }

  /** Links two tasks, or says why it cannot. */
  createLink(from: GanttNode, to: GanttNode, type: GanttLinkType): void {
    const dependency = { from: from.id, to: to.id, type };
    const isAllowed = this.host.linkTypes.includes(type);
    applyLink(this.host, dependency, isAllowed && this.canLink(from, to));
  }

  /** A press on a bar, a handle or a link. */
  handlePointer(event: PointerEvent, target: HTMLElement): void {
    const link = target.dataset['link'];
    if (link) {
      // Keeps the press from moving the focus into the drawing.
      event.preventDefault();
      return this.#setSelectedLink(link);
    }
    createDrag(this, event, target);
  }

  /** Selects a link so that Delete removes it. */
  #setSelectedLink(key: string): void {
    const [from, to] = key.split('\u0000');
    this.#selected = this.host.dependencies.find(
      (item) => String(item.from) === from && String(item.to) === to,
    );
    if (!this.#selected) return;
    const remove = this.#selected;
    // The lines are decoration to assistive technology, so the chart takes
    // the focus and the choice is announced.
    const target = this.host.renderRoot.querySelector<HTMLElement>('.root')!;
    const handleKey = (event: Event) => {
      const { key: pressed } = event as KeyboardEvent;
      if (pressed !== 'Delete' && pressed !== 'Backspace') return;
      event.preventDefault();
      this.#selected = undefined;
      applyUnlink(this.host, remove);
    };
    const clear = () => {
      target.removeEventListener('keydown', handleKey);
      this.#selected = undefined;
      this.host.requestUpdate();
    };
    target.addEventListener('keydown', handleKey);
    target.addEventListener('blur', clear, { once: true });
    target.focus({ preventScroll: true });
    const fmt = new GanttFormat(this.host.languageTag);
    const { byId } = getData(this.host).model;
    handleAnnounce(
      this.host,
      fmt.text('SelectedLink', {
        from: byId.get(from!)?.task.name ?? '',
        to: byId.get(to!)?.task.name ?? '',
      }),
    );
    this.host.requestUpdate();
  }

  /** The editing keys on the focused task. */
  handleKey(event: GanttKeyPress, node: GanttNode): void {
    const { host } = this;
    if (host.linkFrom) return this.#handleLinkKey(event.key, node);
    const fmt = new GanttFormat(host.languageTag);
    if (event.key === 'l' || event.key === 'L') {
      host.linkFrom = node;
      return handleAnnounce(
        host,
        fmt.text('LinkStart', { name: node.task.name }),
      );
    }
    if (node.task.readonly || node.type === 'summary' || !node.dated) return;
    const { key, altKey, shiftKey } = event;
    let reason: WarGanttChangeReason = 'progress';
    let amount = node.progress + (key === '-' ? -10 : 10);
    if (key.startsWith('Arrow')) {
      const forward = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
      reason = !shiftKey ? 'move' : altKey ? 'resize-start' : 'resize-end';
      amount = key === forward ? 1 : -1;
    }
    if (node.type === 'milestone' && reason !== 'move') return;
    if (reason === 'move' && host.editing?.move === false) return;
    void applyChange(
      host,
      node,
      this.computeDraft(node, reason, amount),
      reason,
    );
  }

  /** Keys while a link is being made. */
  #handleLinkKey(key: string, node: GanttNode): void {
    const { host } = this;
    const from = host.linkFrom!;
    const fmt = new GanttFormat(host.languageTag);
    if (key === 'Escape') {
      host.linkFrom = undefined;
      return handleAnnounce(host, fmt.text('LinkCancelled'));
    }
    if (key === 'Delete') {
      const found = host.dependencies.find(
        (item) => String(item.from) === from.id && String(item.to) === node.id,
      );
      host.linkFrom = undefined;
      if (found) applyUnlink(host, found);
      return;
    }
    const type = KEY_TYPES[key];
    if (!type || from.id === node.id) return;
    host.linkFrom = undefined;
    this.createLink(from, node, type);
  }
}
