import { onScrub } from './carousel-events.js';
import { getCarouselHost } from './carousel-host.js';
import { captionOf } from './carousel-slides.js';
import { type PropertyValues } from 'lit';
import { track } from './carousel-state.js';
import { measure, decorate } from './carousel-lifecycle.js';
import { CarouselInteractionBase } from './carousel-base-interaction.js';

/** Holds the render and post-update members of the carousel. */
export class CarouselRenderBase extends CarouselInteractionBase {
  protected onScrub = (event: Event): void => onScrub(getCarouselHost(this), event);

  protected captionOf(index: number): string { return captionOf(getCarouselHost(this), index); }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const track = getCarouselHost(this).track;
    this.decorate();
    this.measure();
    getCarouselHost(this).resolveSync();
    this.setAttribute('data-war-index', String(getCarouselHost(this).activeIndex));
    this.setAttribute('data-war-count', String(getCarouselHost(this).slideTotal));
    this.toggleAttribute('data-war-kenburns', getCarouselHost(this).kenBurns);
    this.toggleAttribute(
      'data-war-ratio',
      Boolean(getCarouselHost(this).aspectRatio) && getCarouselHost(this).aspectRatio !== 'auto',
    );
    this.setAttribute('data-war-captions', getCarouselHost(this).captions);
    this.toggleAttribute('data-war-playing', getCarouselHost(this).playing);
    if (!getCarouselHost(this).moving)
      this.setAttribute('data-war-state', getCarouselHost(this).playing ? 'playing' : 'idle');
    if (
      track &&
      (changed.has('items') || getCarouselHost(this).slideTotal !== getCarouselHost(this).slideCount)
    ) {
      getCarouselHost(this).slideCount = getCarouselHost(this).slideTotal;
      if (getCarouselHost(this).activeIndex >= getCarouselHost(this).slideTotal && getCarouselHost(this).slideTotal)
        getCarouselHost(this).activeIndex = getCarouselHost(this).slideTotal - 1;
    }
    if (
      track &&
      (getCarouselHost(this).pendingApply ||
        changed.has('activeIndex') ||
        getCarouselHost(this).applied === -1) &&
      getCarouselHost(this).slideTotal
    ) {
      const first = getCarouselHost(this).applied === -1;
      const target = getCarouselHost(this).clampIndex(getCarouselHost(this).activeIndex);
      if (target !== getCarouselHost(this).activeIndex) getCarouselHost(this).activeIndex = target;
      if (first || getCarouselHost(this).activeIndex !== getCarouselHost(this).applied) {
        getCarouselHost(this).applied = getCarouselHost(this).activeIndex;
        const slide =
          getCarouselHost(this).slides[
            getCarouselHost(this).activeIndex - (getCarouselHost(this).virtualize ? getCarouselHost(this).virtualFrom : 0)
          ];
        if (slide) {
          getCarouselHost(this).scrollToIndex(
            getCarouselHost(this).activeIndex - (getCarouselHost(this).virtualize ? getCarouselHost(this).virtualFrom : 0),
            first ? 'instant' : 'smooth',
          );
        }
        if (!first) getCarouselHost(this).commit(getCarouselHost(this).activeIndex, 'api');
      }
      getCarouselHost(this).pendingApply = false;
    }
    if (track) {
      getCarouselHost(this).updateDepth(track);
      getCarouselHost(this).updateOffscreen();
    }
    getCarouselHost(this).loadNear();
    getCarouselHost(this).syncPlay();
    if (getCarouselHost(this).debug && !getCarouselHost(this).debugged && getCarouselHost(this).slideTotal) {
      getCarouselHost(this).debugged = true;
      for (const issue of getCarouselHost(this).audit()) {
        this.send('a11y-issue', issue);
        console.warn(`war-carousel: ${issue.message}`);
      }
    }
  }

  /** Marks slides and sizes the track from what was measured. */
  protected measure(): void { measure(getCarouselHost(this)); }

  protected decorate(): void { decorate(getCarouselHost(this)); }
}
