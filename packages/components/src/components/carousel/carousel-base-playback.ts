import { WarUIConfig } from '../../base/war-ui-config.js';
import { now, shareLightStyles, track } from './carousel-state.js';
import { getCarouselHost } from './carousel-host.js';
import { clampIndex, goTo, next, prev, play, pause, afterPlayChange, syncPlay, commit, pauseMedia, finishView } from './carousel-playback.js';
import { type WarCarouselCause } from './carousel-model.js';
import { setHostVar, scrollPos, maxScroll, client, padding, targetFor, scrollToIndex, scrollTrack, markMoving, animateScroll, afterScroll, onScrollEnd, settle, adoptIndex, updateDepth, updateOffscreen, syncScrollbar } from './carousel-scrolling.js';
import { onScroll } from './carousel-events.js';
import { loadNear, onMedia, readHash, writeHash, syncOther } from './carousel-sync.js';
import { CarouselStateBase } from './carousel-base-state.js';

/** Holds the lifecycle, playback and scrolling members of the carousel. */
export class CarouselPlaybackBase extends CarouselStateBase {
  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('data-war-carousel', '');
    getCarouselHost(this).viewSince = this.now();
    this.shareLightStyles();
    const configured = () => {
      const { locale } = WarUIConfig.get();
      if (locale) this.loadMessages(locale);
      this.requestUpdate();
    };
    this.disposables.add(WarUIConfig.subscribe(configured));
    configured();
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    const visibility = () => {
      getCarouselHost(this).hiddenTab = doc.visibilityState === 'hidden';
      this.syncPlay();
    };
    doc.addEventListener('visibilitychange', visibility);
    const media = (event: Event) => this.onMedia(event);
    this.addEventListener('error', media, true);
    this.addEventListener('load', media, true);
    const hash = () => this.readHash();
    view?.addEventListener('hashchange', hash);
    let observer: IntersectionObserver | undefined;
    if (view?.IntersectionObserver) {
      observer = new view.IntersectionObserver((entries) => {
        const last = entries.at(-1);
        if (!last) return;
        const off = !last.isIntersecting;
        if (off !== getCarouselHost(this).offscreen) {
          getCarouselHost(this).offscreen = off;
          this.syncPlay();
          this.requestUpdate();
        }
      });
      observer.observe(this);
    }
    this.disposables.add(() => {
      doc.removeEventListener('visibilitychange', visibility);
      this.removeEventListener('error', media, true);
      this.removeEventListener('load', media, true);
      view?.removeEventListener('hashchange', hash);
      observer?.disconnect();
      cancelAnimationFrame(getCarouselHost(this).frame);
      this.finishView(getCarouselHost(this).activeIndex);
      getCarouselHost(this).synced = null;
    });
    this.readHash();
  }

  protected now(): number { return now(getCarouselHost(this)); }

  protected shareLightStyles(): void { shareLightStyles(getCarouselHost(this)); }

  protected clampIndex(index: number): number { return clampIndex(getCarouselHost(this), index); }

  /** Shows a slide. Returns false when nothing changed. */
  goTo(index: number, cause: WarCarouselCause = 'api'): boolean { return goTo(getCarouselHost(this), index, cause); }

  next(cause: WarCarouselCause = 'api'): boolean { return next(getCarouselHost(this), cause); }

  prev(cause: WarCarouselCause = 'api'): boolean { return prev(getCarouselHost(this), cause); }

  /** Starts or resumes autoplay. */
  play(): void { play(getCarouselHost(this)); }

  /** Pauses autoplay until `play()` is called. */
  pause(): void { pause(getCarouselHost(this)); }

  protected lastPlaying = false;

  protected afterPlayChange(): void { afterPlayChange(getCarouselHost(this)); }

  protected syncPlay(): void { syncPlay(getCarouselHost(this)); }

  protected commit(index: number, cause: WarCarouselCause): void { commit(getCarouselHost(this), index, cause); }

  /** Pauses video, audio and players left behind on a slide. */
  protected pauseMedia(index: number): void { pauseMedia(getCarouselHost(this), index); }

  protected finishView(index: number): void { finishView(getCarouselHost(this), index); }

  protected setHostVar(name: string, value: string): void { setHostVar(getCarouselHost(this), name, value); }

  protected scrollPos(track: HTMLElement): number { return scrollPos(getCarouselHost(this), track); }

  protected maxScroll(track: HTMLElement): number { return maxScroll(getCarouselHost(this), track); }

  protected client(track: HTMLElement): number { return client(getCarouselHost(this), track); }

  protected padding(): { start: number; end: number } { return padding(getCarouselHost(this)); }

  /** Scroll position that puts a slide in its snap place. */
  protected targetFor(track: HTMLElement, slide: HTMLElement): number { return targetFor(getCarouselHost(this), track, slide); }

  protected scrollToIndex(index: number, behavior: 'smooth' | 'instant'): void { scrollToIndex(getCarouselHost(this), index, behavior); }

  protected scrollTrack(track: HTMLElement, logical: number, behavior: 'smooth' | 'instant',): void { scrollTrack(getCarouselHost(this), track, logical, behavior); }

  protected markMoving(track: HTMLElement): void { markMoving(getCarouselHost(this), track); }

  protected animateScroll(track: HTMLElement, target: number, ease: (t: number) => number,): void { animateScroll(getCarouselHost(this), track, target, ease); }

  protected onScroll = (): void => onScroll(getCarouselHost(this));

  protected scrollFrame = 0;

  protected afterScroll(): void { afterScroll(getCarouselHost(this)); }

  protected aim: number | null = null;

  /** `scrollend` also fires between the frames of an interrupted move. */
  protected onScrollEnd(): void { onScrollEnd(getCarouselHost(this)); }

  protected settle(): void { settle(getCarouselHost(this)); }

  /** Takes the slide the track rests on as the active one. */
  protected adoptIndex(track: HTMLElement): void { adoptIndex(getCarouselHost(this), track); }

  protected updateDepth(track: HTMLElement): void { updateDepth(getCarouselHost(this), track); }

  protected updateOffscreen(): void { updateOffscreen(getCarouselHost(this)); }

  protected syncScrollbar(progress: number): void { syncScrollbar(getCarouselHost(this), progress); }

  protected loadNear(): void { loadNear(getCarouselHost(this)); }

  protected onMedia(event: Event): void { onMedia(getCarouselHost(this), event); }

  protected readHash(): void { readHash(getCarouselHost(this)); }

  protected writeHash(): void { writeHash(getCarouselHost(this)); }

  protected syncOther(index: number, cause: WarCarouselCause): void { syncOther(getCarouselHost(this), index, cause); }
}
