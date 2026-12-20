import { PIVOT_MESSAGES } from './pivot-layout-messages.js';
import type { WarPivotGridArea, WarPivotGridValueItem } from './pivot-layout.js';
import { PivotLayoutStateBase } from './pivot-layout-ui-base-state.js';

/** Holds the captions, labels and announcements of the field list controller. */
export abstract class PivotLayoutTextBase extends PivotLayoutStateBase {
  // --------------------------------------------------------------- text

  t(key: string, params: Record<string, string | number> = {}): string {
    const base = this.host.messages?.[key] ?? PIVOT_MESSAGES[key] ?? key;
    return base.replace(/\{(\w+)\}/g, (_, k: string) =>
      String(params[k] ?? ''),
    );
  }


  captionOf(field: string): string {
    return (
      this.captions.get(field) ??
      this.host.fieldDefMap.get(field)?.caption ??
      field
    );
  }


  protected areaLabel(area: WarPivotGridArea): string {
    return this.t(`area.${area}`);
  }


  protected chipLabel(id: string): string {
    const v = this.model.working.values.find((x) => x.id === id);
    if (v) return this.valueCaption(v);
    return this.captionOf(id);
  }


  valueCaption(v: WarPivotGridValueItem): string {
    return (
      v.caption ??
      this.t('value.autoCaption', {
        summary: v.summaryType ?? 'sum',
        field: this.captionOf(v.field),
      })
    );
  }


  /** The text announced and returned for screen readers. */
  describeLayout(): string {
    const w = this.model.working;
    const list = (ids: string[]) =>
      ids.length
        ? ids.map((i) => this.chipLabel(i)).join(', ')
        : this.t('layout.none');
    return this.t('layout.summary', {
      rows: list(w.rows),
      columns: list(w.columns),
      values: list(w.values.map((v) => v.id)),
      filters: list(w.filters),
    });
  }


  announce(text: string): void {
    this.announcement = text;
    this.host.requestUpdate();
  }


  // ------------------------------------------------------------ captions

  setCaption(field: string, caption: string): boolean {
    const previous = this.captionOf(field);
    const event = new CustomEvent('war-field-caption-changing', {
      detail: { field, caption, previous, cancel: false },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    this.host.dispatchEvent(event);
    if (event.defaultPrevented || (event.detail as { cancel: boolean }).cancel)
      return false;
    this.captions.set(field, caption);
    const dup = this.host.fieldDefs.some(
      (f) => f.name !== field && this.captionOf(f.name) === caption,
    );
    if (dup) this.host.warn(`Two fields share the caption "${caption}"`);
    this.host.dispatchEvent(
      new CustomEvent('war-field-caption-changed', {
        detail: { field, caption, previous },
        bubbles: true,
        composed: true,
      }),
    );
    this.host.pushLayout(this.model.applied);
    this.host.requestUpdate();
    return true;
  }


  resetCaption(field: string): void {
    this.captions.delete(field);
    this.host.pushLayout(this.model.applied);
    this.host.requestUpdate();
  }
}
