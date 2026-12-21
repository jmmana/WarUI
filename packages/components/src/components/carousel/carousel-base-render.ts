import { onScrub } from './carousel-events.js';
import { getCarouselHost } from './carousel-host.js';
import { captionOf } from './carousel-slides.js';
import { type PropertyValues } from 'lit';
import './carousel-state.js';
import { measure, decorate } from './carousel-lifecycle.js';
import {
  applyActiveIndex,
  runDebugAudit,
  shouldApplyIndex,
  syncSlideCount,
  syncStateAttributes,
} from './carousel-updated.js';
import { CarouselInteractionBase } from './carousel-base-interaction.js';

/** Holds the render and post-update members of the carousel. */
export class CarouselRenderBase extends CarouselInteractionBase {
  protected onScrub = (event: Event): void => onScrub(getCarouselHost(this), event);

  protected captionOf(index: number): string { return captionOf(getCarouselHost(this), index); }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const host = getCarouselHost(this);
    const track = host.track;
    this.decorate();
    this.measure();
    host.resolveSync();
    syncStateAttributes(host, this);
    if (track && (changed.has('items') || host.slideTotal !== host.slideCount))
      syncSlideCount(host);
    if (track && shouldApplyIndex(host, changed)) applyActiveIndex(host);
    if (track) {
      host.updateDepth(track);
      host.updateOffscreen();
    }
    host.loadNear();
    host.syncPlay();
    runDebugAudit(host);
  }

  /** Marks slides and sizes the track from what was measured. */
  protected measure(): void { measure(getCarouselHost(this)); }

  protected decorate(): void { decorate(getCarouselHost(this)); }
}
