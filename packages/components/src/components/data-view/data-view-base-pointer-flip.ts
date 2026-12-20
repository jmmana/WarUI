import { isRtl, syncPointer, placeCustom, getFieldValue, highlightOptions, highlightText } from './data-view-persisted-highlight.js';
import { getDataViewHost } from './data-view-host.js';
import type {
  WarDataViewItem,
  WarDataViewHighlight,
  WarDataViewTemplateResult,
} from './types.js';
import { highlighted } from './data-view-persisted-highlight.js';
import { defaultItem, rowLabel, recordFlip, flipEnabled, playFlip, updated, observeMedia } from './data-view-flip-media-hooks.js';
import { DataViewResponsivePersistBase } from './data-view-base-responsive-persist.js';

/** Holds the direction, pointer, custom layout, highlight, flip animation and media observing of the data view. */
export class DataViewPointerFlipBase extends DataViewResponsivePersistBase {
  /** Resolved direction: dir='auto' inherits from the nearest ancestor. */
  isRtl(): boolean {
    return isRtl(getDataViewHost(this));
  }

  protected syncPointer(): void {
    syncPointer(getDataViewHost(this));
  }

  /** Places rows of a custom layout via its place() function; a throwing layout falls back to list. */
  protected placeCustom(): void {
    placeCustom(getDataViewHost(this));
  }

  /** Resolves a mapped field: dotted paths with array indexes ('media.0.url') or an accessor; null-safe. */
  getFieldValue(item: WarDataViewItem, field: string): unknown {
    return getFieldValue(getDataViewHost(this), item, field);
  }

  protected highlightOptions(): Required<WarDataViewHighlight> & {
    on: boolean;
  } {
    return highlightOptions(getDataViewHost(this));
  }

  /** Wraps matches of the query terms in mark elements; text nodes only. */
  highlightText(
    text: string,
    query: string = this.searchText,
  ): WarDataViewTemplateResult {
    return highlightText(getDataViewHost(this), text, query);
  }

  protected highlighted(
    item: WarDataViewItem,
    field: string,
    value: unknown,
  ): WarDataViewTemplateResult {
    return highlighted(getDataViewHost(this), item, field, value);
  }

  protected defaultItem(item: WarDataViewItem): WarDataViewTemplateResult {
    return defaultItem(getDataViewHost(this), item);
  }

  /** Mapped title is the item accessible name unless the template sets its own aria-label. */
  protected rowLabel(item: WarDataViewItem): string | undefined {
    return rowLabel(getDataViewHost(this), item);
  }

  protected recordFlip(): void {
    recordFlip(getDataViewHost(this));
  }

  protected flipEnabled(): boolean {
    return flipEnabled(getDataViewHost(this));
  }

  /** FLIP: animates transform/opacity from the recorded rects; cancels any run in flight. */
  protected playFlip(): void {
    playFlip(getDataViewHost(this));
  }

  protected override updated(): void {
    updated(getDataViewHost(this));
  }

  protected observeMedia(): void {
    observeMedia(getDataViewHost(this));
  }
}
