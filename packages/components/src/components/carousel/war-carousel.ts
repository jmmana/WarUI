import { CarouselControlsPropertiesBase } from './carousel-base-controls-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { carouselStyles } from './carousel-styles.js';
import { en as carouselMessages } from '@warlockcode/warui-core/i18n/messages/carousel';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarCarouselOrientation, WarCarouselPagination, WarCarouselArrowPlacement, WarCarouselArrowVariant, WarCarouselIndicator, WarCarouselInactive, WarCarouselCaptions, WarCarouselState, WarCarouselIssue, WarCarouselRenderer } from './carousel-types.js';

export type { WarCarouselOrientation, WarCarouselPagination, WarCarouselArrowPlacement, WarCarouselArrowVariant, WarCarouselIndicator, WarCarouselInactive, WarCarouselCaptions, WarCarouselState, WarCarouselIssue, WarCarouselRenderer } from './carousel-types.js';

registerMessages('carousel', 'en', carouselMessages);

/**
 * @tag war-carousel
 *
 * Slides in a scrolling track, with arrows, pagination and autoplay.
 *
 * @fires war-slide-change - Another slide is active; `detail.cause` says why.
 * @fires war-scroll - The track moved; `detail.progress` is 0 to 1.
 * @fires war-slide-view - A slide was left; `detail.dwell` is the time it was active.
 * @fires war-autoplay-change - Autoplay started or paused.
 * @fires war-image-error - A picture failed and was replaced or marked.
 * @fires war-a11y-issue - Debug mode found an accessibility problem.
 * @csspart base
 * @csspart root
 * @csspart viewport
 * @csspart track
 * @csspart slide
 * @csspart arrow
 * @csspart arrow-prev
 * @csspart arrow-next
 * @csspart play
 * @csspart pagination
 * @csspart bullet
 * @csspart fraction
 * @csspart progress
 * @csspart caption
 * @csspart scrollbar
 * @slot - The slides.
 * @slot prev-icon - Icon of the previous button.
 * @slot next-icon - Icon of the next button.
 * @slot play-icon - Icon that starts autoplay.
 * @slot pause-icon - Icon that pauses autoplay.
 * @slot controls - Replaces the arrows and the play button.
 * @slot pagination - Replaces the pagination.
 * @slot caption - Replaces the caption of the active slide.
 * @slot empty - Content of the empty state.
 */
export class WarCarousel extends CarouselControlsPropertiesBase {

  static readonly suffix = 'carousel';

  static override styles = [WarKitElement.styles as never, carouselStyles];

  /** Loaded when one of their properties is set; `carousel/full` loads all. */
  static override features = defineFeatures({
    zoom: {
      props: { zoomable: false },
      load: () => import('./features/zoom.js'),
    },
    lightbox: {
      props: { enableLightbox: false },
      load: () => import('./features/lightbox.js'),
    },
  });
  static override properties = {
    ...CarouselControlsPropertiesBase.properties,
  };

}

defineWarElement('carousel', WarCarousel);

declare global {
  interface HTMLElementTagNameMap {
    'war-carousel': WarCarousel;
  }
}
