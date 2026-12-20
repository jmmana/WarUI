import { CardStaticApiBase } from './card-base-static-api.js';
import { handleBeforePrint, handleAfterPrint, getVideos, getManagedPlayback, applyVideosPlay, applyVideosPause, handleHoverStart, handleHoverEnd, handleFocusStart, handleFocusEnd } from './card-resize-print-hover.js';
import { syncVideos, syncLazy, syncDimensions, applyMeasureSchedule } from './card-media-render.js';
import { getCardHost, getCardElement } from './card-host.js';
import { measure, applyBodyScrollReset, getBodyText, handleMediaSettled, getMediaItem, renderValidation, toggle, getRegion, render } from './card-media-render.js';
import { type TemplateResult, nothing } from 'lit';
import { renderCard } from './card-render-card.js';
import { CardConnectionBase } from './card-base-connection.js';

/** Holds the print, video, hover, focus, lazy media, measuring and render handling of the card. */
export class CardPrintMediaBase extends CardConnectionBase {
  protected readonly onBeforePrint = (): void =>
    handleBeforePrint(getCardHost(this));

  protected readonly onAfterPrint = (): void => handleAfterPrint(getCardHost(this));

  /** Slotted videos of the media slot plus the generated one. */
  protected videos(): HTMLVideoElement[] {
    return getVideos(getCardHost(this));
  }

  protected get managedPlayback(): boolean {
    return getManagedPlayback(getCardHost(this));
  }

  protected playVideos(): void {
    applyVideosPlay(getCardHost(this));
  }

  protected pauseVideos(): void {
    applyVideosPause(getCardHost(this));
  }

  protected readonly onHoverStart = (): void => handleHoverStart(getCardHost(this));

  protected readonly onHoverEnd = (): void => handleHoverEnd(getCardHost(this));

  protected readonly onFocusStart = (): void => handleFocusStart(getCardHost(this));

  protected readonly onFocusEnd = (event: FocusEvent): void =>
    handleFocusEnd(getCardHost(this), event);

  /** Only one managed card plays at a time. */
  protected readonly onMediaPlay = (): void => {
    const other = CardStaticApiBase.playing;
    if (
      other &&
      other !== getCardElement(this) &&
      other.isConnected &&
      other.managedPlayback
    )
      other.pauseVideos();
    CardStaticApiBase.playing = getCardElement(this);
  };

  protected syncVideos(): void {
    syncVideos(getCardHost(this));
  }

  protected syncLazy(): void {
    syncLazy(getCardHost(this));
  }

  protected syncDimensions(): void {
    syncDimensions(getCardHost(this));
  }

  protected scheduleMeasure(): void {
    applyMeasureSchedule(getCardHost(this));
  }

  /** Unmeasurable layouts (no layout engine, hidden cards) count as overflowing. */
  protected measure(): void {
    measure(getCardHost(this));
  }

  /** Scrolls the body region back to the top. */
  resetBodyScroll(): void {
    applyBodyScrollReset(getCardHost(this));
  }

  /** Full text of the body, from the `body` property or the slotted nodes. */
  protected bodyText(): string {
    return getBodyText(getCardHost(this));
  }

  protected mediaSettled(state: 'loaded' | 'error', src: string): void {
    handleMediaSettled(getCardHost(this), state, src);
  }

  protected mediaItem(
    src: string,
    ready: boolean,
    srcset: string | undefined,
    label: string,
  ): TemplateResult {
    return getMediaItem(getCardHost(this), src, ready, srcset, label);
  }

  protected renderValidation(): TemplateResult | typeof nothing {
    return renderValidation(getCardHost(this));
  }

  protected toggle(): void {
    toggle(getCardHost(this));
  }

  protected region(
    name: 'header' | 'body' | 'footer' | 'actions',
    dividers: Set<string>,
    content: TemplateResult,
    extra = '',
  ): TemplateResult {
    return getRegion(getCardHost(this), name, dividers, content, extra);
  }

  protected override render(): TemplateResult {
    return render(getCardHost(this));
  }

  protected renderCard(): TemplateResult {
    return renderCard(getCardHost(this));
  }
}
