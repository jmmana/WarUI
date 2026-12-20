import { CardStaticApiBase } from './card-base-static-api.js';
import { renderName, getEdgeOf, getRtl, formatNumber, formatDate, renderFormatted, hasContext, openMenu, closeMenu, getMenuItems } from './card-announce-format-menu.js';
import { getCardHost, getCardElement } from './card-host.js';
import type { DateOptions } from './card-format.js';
import { type TemplateResult, nothing } from 'lit';
import { handleMenuKey, handleMenuClick } from './card-announce-format-menu.js';
import { WarCard } from './war-card.js';
import { CardSelectionAnnounceBase } from './card-base-selection-announce.js';

/** Holds the display name, sibling, drag and drop, reorder, number formatting and menu handling of the card. */
export class CardDragMenuBase extends CardSelectionAnnounceBase {
  protected displayName(): string {
    return renderName(getCardHost(this));
  }

  protected siblings(): WarCard[] {
    return [...(this.parentElement?.children ?? [])].filter(
      (child): child is WarCard =>
        child instanceof WarCard && child.reorderable,
    );
  }

  protected canDropOn(source: WarCard): boolean {
    return (
      source !== getCardElement(this) &&
      this.reorderable &&
      !this.disabled &&
      source.parentElement === this.parentElement
    );
  }

  protected edgeOf(event: DragEvent): 'before' | 'after' {
    return getEdgeOf(getCardHost(this), event);
  }

  protected finishDrag(): void {
    CardStaticApiBase.dragSource = undefined;
    this.dragging = false;
    this.removeAttribute('data-dragging');
    for (const card of this.siblings()) card.dropEdge = '';
  }

  protected reorderKey(event: KeyboardEvent): boolean {
    const rtl = this.rtl();
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowRight: rtl ? -1 : 1,
    };
    const step = steps[event.key];
    if (!step) return false;
    event.preventDefault();
    const from = this.siblings().indexOf(getCardElement(this));
    this.moveTo(from, from + step, 'keyboard');
    return true;
  }

  protected moveTo(
    from: number,
    to: number,
    source: 'pointer' | 'keyboard',
  ): void {
    const list = this.siblings();
    if (from < 0 || to < 0 || to >= list.length || from === to) return;
    if (!this.emit('drop', { from, to, source }, { cancelable: true })) return;
    const others = list.filter((card) => card !== getCardElement(this));
    const ref = others[to];
    if (ref) ref.before(this);
    else others[others.length - 1]?.after(this);
    if (source === 'keyboard') this.focus();
    this.announcement = this.i18n.message(
      source === 'keyboard' ? 'cardMoved' : 'cardDropped',
      { title: this.displayName(), position: to + 1, total: list.length },
    );
  }

  /** Formats a number for the active language (Intl.NumberFormat). */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return formatNumber(getCardHost(this), value, options);
  }

  /** Formats a date for the active language, time zone and calendar (Intl.DateTimeFormat). */
  formatDate(value: Date | number | string, options?: DateOptions): string {
    return formatDate(getCardHost(this), value, options);
  }

  protected renderFormatted(): TemplateResult | typeof nothing {
    return renderFormatted(getCardHost(this));
  }

  /** Right-to-left layout: an explicit `dir`/`lang` of the card first, then the inherited direction. */
  protected rtl(): boolean {
    return getRtl(getCardHost(this));
  }

  protected hasContext(): boolean {
    return hasContext(getCardHost(this));
  }

  protected openMenu(x: number | undefined, y: number | undefined): void {
    openMenu(getCardHost(this), x, y);
  }

  protected closeMenu(restoreFocus: boolean): void {
    closeMenu(getCardHost(this), restoreFocus);
  }

  protected menuItems(): HTMLElement[] {
    return getMenuItems(getCardHost(this));
  }

  protected onMenuKey(event: KeyboardEvent): void {
    handleMenuKey(getCardHost(this), event);
  }

  protected onMenuClick(event: MouseEvent): void {
    handleMenuClick(getCardHost(this), event);
  }
}
