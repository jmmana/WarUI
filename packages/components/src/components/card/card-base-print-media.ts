import { CardStaticApiBase } from './card-base-static-api.js';
import { onBeforePrint, onAfterPrint, videos, managedPlayback, playVideos, pauseVideos, onHoverStart, onHoverEnd, onFocusStart, onFocusEnd } from './card-resize-print-hover.js';
import { syncVideos, syncLazy, syncDimensions, scheduleMeasure } from './card-media-render.js';
import { getCardHost, getCardElement } from './card-host.js';
import { measure, resetBodyScroll, bodyText, mediaSettled, mediaItem, renderValidation, toggle, region, render } from './card-media-render.js';
import { type TemplateResult, nothing } from 'lit';
import { renderCard } from './card-render-card.js';
import type { WarCard } from './war-card.js';
import { CardConnectionBase } from './card-base-connection.js';

/** Holds the print, video, hover, focus, lazy media, measuring and render handling of the card. */
export class CardPrintMediaBase extends CardConnectionBase {
  protected readonly onBeforePrint = (): void =>
    onBeforePrint(getCardHost(this));

  protected readonly onAfterPrint = (): void => onAfterPrint(getCardHost(this));

  /** Slotted videos of the media slot plus the generated one. */
  protected videos(): HTMLVideoElement[] {
    return videos(getCardHost(this));
  }

  protected get managedPlayback(): boolean {
    return managedPlayback(getCardHost(this));
  }

  protected playVideos(): void {
    playVideos(getCardHost(this));
  }

  protected pauseVideos(): void {
    pauseVideos(getCardHost(this));
  }

  protected readonly onHoverStart = (): void => onHoverStart(getCardHost(this));

  protected readonly onHoverEnd = (): void => onHoverEnd(getCardHost(this));

  protected readonly onFocusStart = (): void => onFocusStart(getCardHost(this));

  protected readonly onFocusEnd = (event: FocusEvent): void =>
    onFocusEnd(getCardHost(this), event);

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
    scheduleMeasure(getCardHost(this));
  }

  /** Unmeasurable layouts (no layout engine, hidden cards) count as overflowing. */
  protected measure(): void {
    measure(getCardHost(this));
  }

  /** Scrolls the body region back to the top. */
  resetBodyScroll(): void {
    resetBodyScroll(getCardHost(this));
  }

  /** Full text of the body, from the `body` property or the slotted nodes. */
  protected bodyText(): string {
    return bodyText(getCardHost(this));
  }

  protected mediaSettled(state: 'loaded' | 'error', src: string): void {
    mediaSettled(getCardHost(this), state, src);
  }

  protected mediaItem(
    src: string,
    ready: boolean,
    srcset: string | undefined,
    label: string,
  ): TemplateResult {
    return mediaItem(getCardHost(this), src, ready, srcset, label);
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
    return region(getCardHost(this), name, dividers, content, extra);
  }

  protected override render(): TemplateResult {
    return render(getCardHost(this));
  }

  protected renderCard(): TemplateResult {
    return renderCard(getCardHost(this));
  }
}
