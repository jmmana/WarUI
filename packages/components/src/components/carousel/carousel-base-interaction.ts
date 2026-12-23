import { onKeydown, onFocusIn, onFocusOut, onEnter, onLeave, handleWheel, onPointerDown, onPointerMove, onPointerUp, onClick, onDblClick, onSlotChange } from './carousel-events.js';
import { getCarouselHost } from './carousel-host.js';
import { type PropertyValues, type TemplateResult, nothing } from 'lit';
import { virtualWindow, type WarCarouselItem } from './carousel-model.js';
import { arrow, getPlayButton, renderPagesView, handleTabKey, getIndicator } from './carousel-controls.js';
import { slideBody, slotted, firstPaintVars, renderSlides } from './carousel-slides.js';
import { render } from './carousel-render.js';
import { CarouselPlaybackBase } from './carousel-base-playback.js';
import { WarCarousel } from './war-carousel.js';

/** Holds the synchronisation, keyboard, pointer and update members of the carousel. */
export class CarouselInteractionBase extends CarouselPlaybackBase {
  protected resolveSync(): void {
    const syncWith = getCarouselHost(this).syncWith;
    let other: WarCarousel | null = null;
    if (typeof syncWith === 'string' && syncWith)
      other = (this.getRootNode() as Document).querySelector<WarCarousel>(syncWith);
    else if (syncWith instanceof WarCarousel) other = syncWith;
    if (other === getCarouselHost(this).synced) return;
    getCarouselHost(this).synced = other;
    if (!other) return;
    const follow = (event: Event) => {
      if (event.target !== other) return;
      const detail = (event as CustomEvent<{ index: number; cause: string }>)
        .detail;
      if (detail.cause !== 'sync') getCarouselHost(this).goTo(detail.index, 'sync');
    };
    other.addEventListener('war-slide-change', follow);
    this.disposables.add(() =>
      other.removeEventListener('war-slide-change', follow),
    );
    if (other.activeIndex !== getCarouselHost(this).activeIndex)
      getCarouselHost(this).goTo(other.activeIndex, 'sync');
  }

  protected owns(event: Event): boolean {
    const owner = event
      .composedPath()
      .find((node) => node instanceof WarCarousel);
    return owner === (this as unknown);
  }

  protected onKeydown = (event: KeyboardEvent): void => onKeydown(getCarouselHost(this), event);

  protected onFocusIn = (event: FocusEvent): void => onFocusIn(getCarouselHost(this), event);

  protected onFocusOut = (event: FocusEvent): void => onFocusOut(getCarouselHost(this), event);

  protected onEnter = (): void => onEnter(getCarouselHost(this));

  protected onLeave = (): void => onLeave(getCarouselHost(this));

  protected onWheel = (event: WheelEvent): void => handleWheel(getCarouselHost(this), event);

  protected onPointerDown = (event: PointerEvent): void => onPointerDown(getCarouselHost(this), event);

  protected onPointerMove = (event: PointerEvent): void => onPointerMove(getCarouselHost(this), event);

  protected onPointerUp = (event: PointerEvent): void => onPointerUp(getCarouselHost(this), event);

  protected onClick = (event: MouseEvent): void => onClick(getCarouselHost(this), event);

  protected onDblClick = (event: MouseEvent): void => onDblClick(getCarouselHost(this), event);

  protected pinchStart = 0;

  protected virtualFrom = 0;

  protected virtualTo = 0;

  protected override willUpdate(changed: PropertyValues = new Map()): void {
    super.willUpdate();
    if (getCarouselHost(this).virtualize && getCarouselHost(this).items.length) {
      const range = virtualWindow(
        getCarouselHost(this).items.length,
        getCarouselHost(this).activeIndex,
        getCarouselHost(this).perView,
        3,
      );
      this.virtualFrom = range.from;
      this.virtualTo = range.to;
    } else {
      this.virtualFrom = 0;
      this.virtualTo = getCarouselHost(this).items.length;
    }
    if (
      changed.has('activeIndex') &&
      getCarouselHost(this).activeIndex !== getCarouselHost(this).applied &&
      getCarouselHost(this).applied !== -1
    )
      this.pendingApply = true;
  }

  protected pendingApply = false;

  protected arrow(dir: 'prev' | 'next'): TemplateResult { return arrow(getCarouselHost(this), dir); }

  protected playButton(): TemplateResult | typeof nothing { return getPlayButton(getCarouselHost(this)); }

  protected pagesView(): TemplateResult | typeof nothing { return renderPagesView(getCarouselHost(this)); }

  protected tabKey(event: KeyboardEvent, i: number, snaps: number[]): void { handleTabKey(getCarouselHost(this), event, i, snaps); }

  protected indicator(): TemplateResult | typeof nothing { return getIndicator(getCarouselHost(this)); }

  protected slideBody(item: WarCarouselItem, index: number,): TemplateResult | string | Node { return slideBody(getCarouselHost(this), item, index); }

  protected slotted(): TemplateResult { return slotted(getCarouselHost(this)); }

  protected onSlotChange = (): void => onSlotChange(getCarouselHost(this));

  /**
   * Geometry the first paint needs before anything is measured, so server HTML
   * and the first client frame have the final slide columns and ratio (no layout
   * shift). Measured values on the host take over as soon as they exist.
   */
  protected firstPaintVars(): Record<string, string> { return firstPaintVars(getCarouselHost(this)); }

  protected renderSlides(): TemplateResult { return renderSlides(getCarouselHost(this)); }

  protected override render(): TemplateResult { return render(getCarouselHost(this)); }
}
