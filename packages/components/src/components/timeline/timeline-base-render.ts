import { remind } from './timeline-data.js';
import { getTimelineHost } from './timeline-host.js';
import { type PropertyValues } from 'lit';
import { willUpdate, updated, applyStyles } from './timeline-lifecycle.js';
import { flags, renderCard, typeIndex } from './timeline-render-card.js';
import { renderActions } from './timeline-render-actions.js';
import { type WarTimelineItem, type WarTimelineAction } from './timeline-core.js';
import { row, evenList, axisRow, renderCanvas, details } from './timeline-render-layout.js';
import { render } from './timeline-render.js';
import type * as Links from './features/links.js';
import { contextActions } from './timeline-interaction.js';
import { TimelineNavigationBase } from './timeline-base-navigation.js';

/** Holds the update, styling and render methods of the timeline. */
export class TimelineRenderBase extends TimelineNavigationBase {
  protected remind(): void { remind(getTimelineHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getTimelineHost(this), changed); }

  protected renderStart = 0;

  protected override updated(changed: PropertyValues): void { updated(getTimelineHost(this), changed); }

  protected applyStyles(): void { applyStyles(getTimelineHost(this)); }

  protected drawLinks(): void { this.feature<typeof Links>('links')?.renderLinks(getTimelineHost(this)); }

  protected card(item: WarTimelineItem, flags: string[]) { return renderCard(getTimelineHost(this), item, flags); }

  protected typeList: string[] = [];

  protected typeIndex(type: string): number { return typeIndex(getTimelineHost(this), type); }

  protected flags(items: WarTimelineItem[]) { return flags(getTimelineHost(this), items); }

  protected actions(item: WarTimelineItem) { return renderActions(getTimelineHost(this), item); }

  protected row(item: WarTimelineItem, flags: string[]) { return row(getTimelineHost(this), item, flags); }

  protected evenList(items: WarTimelineItem[], flag: (i: WarTimelineItem) => string[],) { return evenList(getTimelineHost(this), items, flag); }

  protected scaledList(items: WarTimelineItem[], [from, to]: [number, number], flag: (i: WarTimelineItem) => string[],) { return this.renderFeature('scaled', items, [from, to], flag); }

  protected axisRow([from, to]: [number, number]) { return axisRow(getTimelineHost(this), [from, to]); }

  protected canvas(items: WarTimelineItem[]) { return renderCanvas(getTimelineHost(this), items); }

  protected details(id: string, part: string) { return details(getTimelineHost(this), id, part); }

  protected override render() { return render(getTimelineHost(this)); }

  protected contextActions(): WarTimelineAction[] { return contextActions(getTimelineHost(this)); }
}
