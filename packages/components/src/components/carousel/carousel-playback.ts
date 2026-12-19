import { nearestSnap, type WarCarouselCause } from './carousel-model.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Executes clampIndex for WarCarousel. */
export function clampIndex(host: CarouselHost, index: number): number {
  const count = host.slideTotal;
  if (!count) return 0;
  const snaps = host.getSnaps();
  const wanted = Math.min(Math.max(0, Math.round(index)), count - 1);
  return snaps[nearestSnap(snaps, wanted)] ?? wanted;
}

/** Executes goTo for WarCarousel. */
export function goTo(host: CarouselHost, index: number, cause: WarCarouselCause = 'api'): boolean {
  if (!host.slideTotal) return false;
  const target = host.clampIndex(index);
  const changed = target !== host.activeIndex;
  if (changed) host.commit(target, cause);
  if (!host.virtualize) host.scrollToIndex(target, 'smooth');
  else
    void host.updateComplete.then(() =>
      host.scrollToIndex(target - host.virtualFrom, 'instant'),
    );
  return changed;
}

/** Executes next for WarCarousel. */
export function next(host: CarouselHost, cause: WarCarouselCause = 'api'): boolean {
  const controller = host.createController();
  controller.goTo(host.activeIndex);
  const before = controller.state.index;
  controller.next();
  const to = controller.state.index;
  return to !== before ? host.goTo(to, cause) : false;
}

/** Executes prev for WarCarousel. */
export function prev(host: CarouselHost, cause: WarCarouselCause = 'api'): boolean {
  const controller = host.createController();
  controller.goTo(host.activeIndex);
  const before = controller.state.index;
  controller.prev();
  const to = controller.state.index;
  return to !== before ? host.goTo(to, cause) : false;
}

/** Executes play for WarCarousel. */
export function play(host: CarouselHost): void {
  host.userChoice = 'play';
  if (!host.autoplay) host.autoplay = true;
  host.afterPlayChange();
}

/** Executes pause for WarCarousel. */
export function pause(host: CarouselHost): void {
  host.userChoice = 'pause';
  host.afterPlayChange();
}

/** Executes afterPlayChange for WarCarousel. */
export function afterPlayChange(host: CarouselHost): void {
  host.syncPlay();
  host.requestUpdate();
}

/** Executes syncPlay for WarCarousel. */
export function syncPlay(host: CarouselHost): void {
  const playing = host.playing;
  if (playing !== host.lastPlaying) {
    host.lastPlaying = playing;
    host.send('autoplay-change', { playing });
  }
  if (!playing) {
    host.cancelLater('autoplay');
    return;
  }
  const slide = host.slides[host.activeIndex];
  const own = Number(slide?.getAttribute('data-war-autoplay-delay'));
  const delay = Number.isFinite(own) && own > 0 ? own : host.autoplayDelay;
  host.setHostVar('--_ap-ms', `${delay}ms`);
  host.later(
    'autoplay',
    () => {
      if (!host.playing) return;
      if (!host.next('autoplay')) {
        if (host.loop || host.slideTotal > 1) host.goTo(0, 'autoplay');
      }
      host.syncPlay();
    },
    delay,
  );
}

/** Executes commit for WarCarousel. */
export function commit(host: CarouselHost, index: number, cause: WarCarouselCause): void {
  const previous = host.activeIndex;
  host.pauseMedia(previous);
  host.finishView(previous);
  host.lastCause = cause;
  host.activeIndex = index;
  host.applied = index;
  const slide = host.slides[index];
  host.send('slide-change', {
    index,
    previous,
    count: host.slideTotal,
    cause,
    id: slide?.id || host.items[index]?.id || '',
  });
  host.count('navigate');
  host.remember(String(index + 1));
  if (host.announceSlides && cause !== 'autoplay' && !host.playing)
    host.speak(
      host.text('carouselAnnounce', {
        index: index + 1,
        count: host.slideTotal,
      }),
    );
  host.writeHash();
  host.syncOther(index, cause);
  host.viewSince = host.now();
  host.syncPlay();
}

/** Executes pauseMedia for WarCarousel. */
export function pauseMedia(host: CarouselHost, index: number): void {
  const slide = host.slides[index - (host.virtualize ? host.virtualFrom : 0)];
  for (const media of slide?.querySelectorAll<
    HTMLElement & { pause?: () => void }
  >('video, audio, war-video-player') ?? [])
    media.pause?.();
}

/** Executes finishView for WarCarousel. */
export function finishView(host: CarouselHost, index: number): void {
  if (!host.slideTotal || host.viewSince === 0) return;
  host.send('slide-view', {
    index,
    id: host.slides[index]?.id || host.items[index]?.id || '',
    dwell: Math.max(0, host.now() - host.viewSince),
  });
}
