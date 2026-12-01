/**
 * WarCalendar sticky header inside the body scroll (CALE-A01-F12, issue #241).
 *
 * Framework-free controller. The header element must be a descendant of the
 * scrolling body element (the element with `overflow: auto`). It is pinned with
 * `position: sticky; top: 0` inside that scroller.
 *
 * | option              | default | notes                                          |
 * | ------------------- | ------- | ---------------------------------------------- |
 * | stickyHeader        | true    | pins the header to the top of the body         |
 * | stickyHeaderShadow  | false   | shadow class only while body.scrollTop > 0     |
 *
 * Column alignment: because the header lives inside the same scroll container
 * as the rows, it shares the body's content width. A classic or overlay
 * vertical scrollbar therefore narrows header and rows equally and needs no
 * compensation. Horizontal scrolling moves header and rows together; give both
 * the same grid template and a common minimum inline size.
 *
 * Focus: the body gets `scroll-padding-top` equal to the header height (kept in
 * `--war-calendar-sticky-height`), so scroll-into-view does not leave a focused
 * cell under the header. Put an all-day row inside the header element to make
 * it part of the sticky section. Existing `role` attributes are not touched.
 *
 * Disabling the option removes the inline position, top, z-index, background and
 * box-shadow styles that this controller set on the header.
 */

export interface WarCalendarStickyHeaderOptions {
  stickyHeader?: boolean;
  stickyHeaderShadow?: boolean;
}

const HEIGHT_PROPERTY = '--war-calendar-sticky-height';

export class WarCalendarStickyHeader {
  static readonly defaults: Required<WarCalendarStickyHeaderOptions> =
    Object.freeze({ stickyHeader: true, stickyHeaderShadow: false });
  static readonly stickyClassName = 'war-calendar__sticky-header';
  static readonly shadowClassName = 'war-calendar__sticky-header--shadow';

  readonly body: HTMLElement;
  readonly header: HTMLElement;

  private resolved: Required<WarCalendarStickyHeaderOptions>;
  private observer: ResizeObserver | undefined;
  private readonly onScroll = () => this.apply();

  constructor(
    body: HTMLElement,
    header: HTMLElement,
    options: WarCalendarStickyHeaderOptions = {},
  ) {
    if (!body.contains(header) || body === header) {
      throw new Error(
        'WarCalendarStickyHeader: the header must be a descendant of the scrolling body.',
      );
    }
    this.body = body;
    this.header = header;
    this.resolved = { ...WarCalendarStickyHeader.defaults };
    this.merge(options);
    body.addEventListener('scroll', this.onScroll, { passive: true });
    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => this.apply());
      this.observer.observe(header);
    }
    this.apply();
  }

  get options(): Readonly<Required<WarCalendarStickyHeaderOptions>> {
    return Object.freeze({ ...this.resolved });
  }

  setOptions(options: WarCalendarStickyHeaderOptions): void {
    this.merge(options);
    this.apply();
  }

  /** Re-applies the state, for example after the header content changed. */
  update(): void {
    this.apply();
  }

  destroy(): void {
    this.body.removeEventListener('scroll', this.onScroll);
    this.observer?.disconnect();
    this.observer = undefined;
    this.resolved = { stickyHeader: false, stickyHeaderShadow: false };
    this.apply();
  }

  private merge(options: WarCalendarStickyHeaderOptions): void {
    if (options.stickyHeader !== undefined) {
      this.resolved.stickyHeader = Boolean(options.stickyHeader);
    }
    if (options.stickyHeaderShadow !== undefined) {
      this.resolved.stickyHeaderShadow = Boolean(options.stickyHeaderShadow);
    }
  }

  private apply(): void {
    const { stickyHeader, stickyHeaderShadow } = this.resolved;
    const { header, body } = this;
    const style = header.style;
    header.classList.toggle(WarCalendarStickyHeader.stickyClassName, stickyHeader);
    if (stickyHeader) {
      style.position = 'sticky';
      style.top = '0';
      style.zIndex = '1';
      style.background = 'var(--war-calendar-sticky-background, Canvas)';
      body.style.setProperty(HEIGHT_PROPERTY, `${header.offsetHeight}px`);
      body.style.setProperty('scroll-padding-top', `var(${HEIGHT_PROPERTY})`);
    } else {
      style.position = '';
      style.top = '';
      style.zIndex = '';
      style.background = '';
      body.style.removeProperty(HEIGHT_PROPERTY);
      body.style.removeProperty('scroll-padding-top');
    }
    const shadow = stickyHeader && stickyHeaderShadow && body.scrollTop > 0;
    header.classList.toggle(WarCalendarStickyHeader.shadowClassName, shadow);
    style.boxShadow = shadow
      ? 'var(--war-calendar-sticky-shadow, 0 2px 4px rgb(0 0 0 / 0.25))'
      : '';
  }
}