import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { destroy, time, list, rebuild, visible, indexOf, retry, importFile, exportData, exportImage } from './timeline-data.js';
import { getTimelineHost } from './timeline-host.js';
import { type WarTimelineEvent, type WarTimelineItem } from './timeline-core.js';
import { commit, apply, record, addEvent, updateEvent, removeEvent, move, resize, applyChanges, undo, redo } from './timeline-editing.js';
import { text, describe, describeChanges, announce } from './timeline-locale.js';
import { getState, diagnostics, getStats, selectedIds, select, next, focus, eventNode } from './timeline-navigation.js';
import { TimelineStateBase } from './timeline-base-state.js';

/** Holds the lifecycle, editing, history, export and selection methods of the timeline. */
export class TimelineEditingBase extends TimelineStateBase {
  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      const observer = new view.ResizeObserver((entries) => {
        const width = entries.at(-1)!.contentRect.width;
        const narrow = width > 0 && width < getTimelineHost(this).breakpoint;
        if (getTimelineHost(this).responsive) this.toggleAttribute('data-narrow', narrow);
        this.requestUpdate();
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    this.disposables.add(() => {
      clearInterval(getTimelineHost(this).reminderTimer);
      getTimelineHost(this).reminderTimer = undefined;
      getTimelineHost(this).drag = undefined;
    });
  }

  destroy(): void { destroy(getTimelineHost(this)); }

  protected get time(): number { return time(getTimelineHost(this)); }

  protected get list(): WarTimelineEvent[] { return list(getTimelineHost(this)); }

  protected rebuild(): void { rebuild(getTimelineHost(this)); }

  protected visible(): WarTimelineItem[] { return visible(getTimelineHost(this)); }

  protected commit(events: WarTimelineEvent[], reason: string, id: string) { return commit(getTimelineHost(this), events, reason, id); }

  protected apply(events: WarTimelineEvent[], reason: string, id: string) { return apply(getTimelineHost(this), events, reason, id); }

  protected record(type: string, detail: unknown): boolean { return record(getTimelineHost(this), type, detail); }

  protected indexOf(id: string): number { return indexOf(getTimelineHost(this), id); }

  addEvent(event: WarTimelineEvent): string { return addEvent(getTimelineHost(this), event); }

  updateEvent(id: string, patch: Partial<WarTimelineEvent>): boolean { return updateEvent(getTimelineHost(this), id, patch); }

  removeEvent(id: string): boolean { return removeEvent(getTimelineHost(this), id); }

  /** Moves an event, keeping its duration. */
  move(id: string, delta: number): boolean { return move(getTimelineHost(this), id, delta); }

  resize(id: string, delta: number): boolean { return resize(getTimelineHost(this), id, delta); }

  /** Applies server changes in one step. */
  applyChanges(changes: { add?: WarTimelineEvent[]; update?: WarTimelineEvent[]; remove?: string[]; }): void { applyChanges(getTimelineHost(this), changes); }

  undo(): boolean { return undo(getTimelineHost(this)); }

  redo(): boolean { return redo(getTimelineHost(this)); }

  retry(): void { retry(getTimelineHost(this)); }

  importFile(text: string): number { return importFile(getTimelineHost(this), text); }

  exportData(format: 'csv' | 'ics' | 'json' = 'csv'): string { return exportData(getTimelineHost(this), format); }

  /** A standalone SVG picture of the events on a time axis. */
  exportImage(width = 640): string { return exportImage(getTimelineHost(this), width); }

  getState() { return getState(getTimelineHost(this)); }

  diagnostics() { return diagnostics(getTimelineHost(this)); }

  getStats() { return getStats(getTimelineHost(this)); }

  describe(): string { return describe(getTimelineHost(this)); }

  /** What changed between the previous data and the current one. */
  describeChanges(): string { return describeChanges(getTimelineHost(this)); }

  announce(message: string): void { announce(getTimelineHost(this), message); }

  protected get selectedIds(): Set<string> { return selectedIds(getTimelineHost(this)); }

  select(id: string, options: { toggle?: boolean } = {}): void { select(getTimelineHost(this), id, options); }

  bulk(action: 'remove' | 'update', patch: Partial<WarTimelineEvent> = {}) {
    const ids = new Set([...this.selectedIds].map((id) => this.indexOf(id)));
    const next =
      action === 'remove'
        ? getTimelineHost(this).events!.filter((_, i) => !ids.has(i))
        : getTimelineHost(this).events!.map((e, i) => (ids.has(i) ? { ...e, ...patch } : e));
    this.commit(next, action, '');
    if (action === 'remove') {
      getTimelineHost(this).selection = [];
      getTimelineHost(this).value = '';
    }
  }

  override focus(options?: FocusOptions): void { focus(getTimelineHost(this), options); }

  protected eventNode(id = ''): HTMLElement | undefined { return eventNode(getTimelineHost(this), id); }
}
