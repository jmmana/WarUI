/** Hides the controls while playing and handles pointer input on the video. */
import type { ReactiveController } from 'lit';
import type { WarVideoPlayer } from './war-video-player.js';

export class ControlsController implements ReactiveController {
  /** Position under the pointer on the seek bar, from 0 to 1. */
  preview: number | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #abort: AbortController | null = null;
  #isOverBar = false;
  #isTouch = false;
  #isIdleBefore = false;

  constructor(readonly host: WarVideoPlayer) {}

  hostConnected(): void {
    if (this.#abort) return;
    this.#abort = new AbortController();
    const { host } = this;
    const options = { signal: this.#abort.signal };
    const handleActivity = () => this.handleActivity();
    for (const type of ['pointermove', 'keydown', 'focusin'])
      host.addEventListener(type, handleActivity, options);
    host.addEventListener(
      'pointerdown',
      (event) => {
        this.#isTouch = event.pointerType === 'touch';
        this.#isIdleBefore = host.isIdle;
        this.handleActivity();
      },
      options,
    );
    host.addEventListener('pointerleave', () => this.#applyIdle(), options);
    host.addEventListener(
      'click',
      (event) => this.#handleClick(event),
      options,
    );
    host.addEventListener(
      'dblclick',
      (event) => {
        if (this.#isSurface(event) && !this.#isTouch)
          void host.toggleFullscreen();
      },
      options,
    );
    host.ownerDocument.addEventListener(
      'fullscreenchange',
      () => host.requestUpdate(),
      options,
    );
  }

  hostDisconnected(): void {
    this.#abort?.abort();
    this.#abort = null;
    this.#applyTimerStop();
    this.host.isIdle = false;
  }

  hostUpdated(): void {
    if (this.host.state !== 'playing') {
      this.#applyTimerStop();
      this.host.isIdle = false;
    } else if (this.#timer === undefined && !this.host.isIdle)
      this.handleActivity();
  }

  /** Shows the controls and starts counting again. */
  handleActivity(): void {
    this.#applyTimerStop();
    this.host.isIdle = false;
    if (this.host.state === 'playing')
      this.#timer = setTimeout(
        () => this.#applyIdle(),
        this.host.controlsTimeout,
      );
  }

  /** Remembers that the pointer rests on the bar, which keeps it visible. */
  setOverBar(isOver: boolean): void {
    this.#isOverBar = isOver;
  }

  /** Moves the preview of the seek bar. */
  setPreview(fraction: number | null): void {
    this.preview = fraction;
    this.host.requestUpdate();
  }

  #applyTimerStop(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  /** Hides the controls, unless the viewer is using them. */
  #applyIdle(): void {
    this.#timer = undefined;
    const { host } = this;
    if (host.state !== 'playing' || host.persistControls || this.#isOverBar)
      return;
    const focused = host.shadowRoot?.activeElement;
    const isUsed =
      focused?.localName === 'select' ||
      (!!focused?.closest('.controls') && focused.matches(':focus-visible'));
    if (!isUsed) host.isIdle = true;
  }

  #isSurface(event: Event): boolean {
    const origin = event.composedPath()[0] as Element;
    return origin.localName === 'video' || !!origin.closest?.('.captions');
  }

  /** A click plays or pauses; a tap shows or hides the controls. */
  #handleClick(event: Event): void {
    if (!this.#isSurface(event)) return;
    const { host } = this;
    host.shadowRoot?.querySelector<HTMLElement>('.frame')?.focus();
    if (this.#isTouch && host.state === 'playing') {
      if (!this.#isIdleBefore && !host.persistControls) {
        this.#applyTimerStop();
        host.isIdle = true;
      }
    } else host.togglePlay();
  }
}
