import { CardStaticApiBase } from './card-base-static-api.js';
import { handleBeforePrint, handleAfterPrint, getManagedPlayback, applyVideosPause, handleHoverStart, handleHoverEnd, handleFocusStart, handleFocusEnd } from './card-resize-print-hover.js';
import { getCardHost, getCardElement } from './card-host.js';
import { applyBodyScrollReset, toggle, getRegion, render } from './card-media-render.js';
import { type TemplateResult } from 'lit';
import { renderCard } from './card-render-card.js';
import { CardConnectionBase } from './card-base-connection.js';

/** Holds the print, video, hover, focus, lazy media, measuring and render handling of the card. */
export class CardPrintMediaBase extends CardConnectionBase {
  protected readonly onBeforePrint = (): void =>
    handleBeforePrint(getCardHost(this));

  protected readonly onAfterPrint = (): void => handleAfterPrint(getCardHost(this));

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
      getManagedPlayback(getCardHost(other))
    )
      applyVideosPause(getCardHost(other));
    CardStaticApiBase.playing = getCardElement(this);
  };

  /** Scrolls the body region back to the top. */
  resetBodyScroll(): void {
    applyBodyScrollReset(getCardHost(this));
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
