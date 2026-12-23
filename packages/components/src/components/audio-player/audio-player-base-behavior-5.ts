import { handleScrubMove, handleScrubUp, applyPreview, handleScrubKey, handleKey, handleDrop } from './audio-player-interaction.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { getValueText } from './audio-player-locale.js';
import { type TemplateResult, nothing } from 'lit';
import { renderBtn, getBdi, renderTimeline, renderTime, renderControls, renderMeta, renderPanels, render } from './audio-player-render.js';
import { AudioPlayerBaseBehavior4 } from './audio-player-base-behavior-4.js';

/** Behavior group 5 of the audio-player. */
export class AudioPlayerBaseBehavior5 extends AudioPlayerBaseBehavior4 {
  protected onScrubMove = (event: PointerEvent): void => handleScrubMove(getAudioPlayerHost(this), event);

  protected onScrubUp = (event: PointerEvent): void => handleScrubUp(getAudioPlayerHost(this), event);

  protected preview(f: number): void { applyPreview(getAudioPlayerHost(this), f); }

  /** The text a screen reader speaks for the timeline. */
  get valueText(): string { return getValueText(getAudioPlayerHost(this)); }

  protected onScrubKey = (event: KeyboardEvent): void => handleScrubKey(getAudioPlayerHost(this), event);

  protected onKey = (event: KeyboardEvent): void => handleKey(getAudioPlayerHost(this), event);

  protected onDrop = (event: DragEvent): void => handleDrop(getAudioPlayerHost(this), event);

  protected btn(part: string, label: string, onClick: () => void, body: TemplateResult | string, pressed?: boolean, extra = '',): TemplateResult { return renderBtn(getAudioPlayerHost(this), part, label, onClick, body, pressed, extra); }

  protected bdi(text: string): TemplateResult | string { return getBdi(getAudioPlayerHost(this), text); }

  protected renderTimeline(): TemplateResult { return renderTimeline(getAudioPlayerHost(this)); }

  protected renderTime(): TemplateResult | typeof nothing { return renderTime(getAudioPlayerHost(this)); }

  protected renderControls(): TemplateResult { return renderControls(getAudioPlayerHost(this)); }

  protected renderMeta(): TemplateResult | typeof nothing { return renderMeta(getAudioPlayerHost(this)); }

  protected renderPanels(): TemplateResult { return renderPanels(getAudioPlayerHost(this)); }

  protected override render(): TemplateResult { return render(getAudioPlayerHost(this)); }
}
