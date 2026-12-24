import type { ReactiveController } from 'lit';
import {
  clampProgress,
  type GanttNode,
} from '@warlockcode/warui-core/gantt/tree';
import { moveSpan, resizeSpan } from '@warlockcode/warui-core/gantt/span';
import type { GanttLinkType } from '@warlockcode/warui-core/gantt/types';
import { applyChange } from './gantt-commit.js';
import { applyLink, applyUnlink, handleRefusal } from './gantt-link-commit.js';
import { getDates } from './gantt-cells.js';
import { GanttFormat } from './gantt-format.js';
import { createDrag } from './gantt-drag.js';
import {
  handleLinkEndsReset,
  getLinkKeys,
  getPendingType,
  isBinding,
  setPendingEnd,
} from './gantt-link-keys.js';
import { handleLinkPreviewEnd, syncLinkPreview } from './gantt-link-preview.js';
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
import type { WarGanttChangeReason } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';
import { handleAnnounce } from './gantt-announce.js';
import { setPartMessages } from './gantt-part-messages.js';

setPartMessages();

const KEY_TYPES: Record<string, GanttLinkType> = {
  '1': 'FS',
  '2': 'SS',
  '3': 'FF',
  '4': 'SF',
};

/** The editing behaviour of one chart. */
export class EditController implements ReactiveController {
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

  /** Links two tasks as the user asked, unless the type is not offered. */
  createLink(from: GanttNode, to: GanttNode, type: GanttLinkType): void {
    if (!this.host.linkTypes.includes(type))
      return void handleRefusal(this.host);
    const dependency = { from: from.id, to: to.id, type };
    applyLink(this.host, dependency, { isUser: true });
  }

  /** A press on a bar or one of its handles. */
  handlePointer(event: PointerEvent, target: HTMLElement): void {
    createDrag(this, event, target);
  }

  /** The editing keys on the focused task. */
  handleKey(event: GanttKeyPress, node: GanttNode): void {
    const { host } = this;
    if (host.linkFrom) return this.#handleLinkKey(event, node);
    const fmt = new GanttFormat(host.languageTag);
    if (host.keyboardLinking && isBinding(event, getLinkKeys(host).link)) {
      host.linkFrom = node;
      handleLinkEndsReset(host);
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
  #handleLinkKey(event: GanttKeyPress, node: GanttNode): void {
    const { host } = this;
    const from = host.linkFrom!;
    const fmt = new GanttFormat(host.languageTag);
    const keys = getLinkKeys(host);
    const stop = () => {
      host.linkFrom = undefined;
      handleLinkPreviewEnd(host);
    };
    if (isBinding(event, keys.cancel)) {
      stop();
      return handleAnnounce(host, fmt.text('LinkCancelled'));
    }
    const isStart = isBinding(event, keys.start);
    if (isStart || isBinding(event, keys.finish)) {
      const type = setPendingEnd(host, isStart ? 'S' : 'F');
      // The row is judged again: a rule may depend on the type. The row the
      // link starts on is not a target until another one is chosen.
      if (node !== from) {
        const [first, last] = [from.id, node.id];
        syncLinkPreview(host, { from: first, to: last, type, row: last });
      }
      return handleAnnounce(host, fmt.text(type));
    }
    if (event.key === 'Delete') {
      const found = host.dependencies.find(
        (item) => String(item.from) === from.id && String(item.to) === node.id,
      );
      stop();
      if (found) applyUnlink(host, found);
      return;
    }
    const isMade = isBinding(event, keys.create) || isBinding(event, keys.link);
    const type = isMade ? getPendingType(host) : KEY_TYPES[event.key];
    if (!type || from.id === node.id) return;
    stop();
    this.createLink(from, node, type);
  }
}
