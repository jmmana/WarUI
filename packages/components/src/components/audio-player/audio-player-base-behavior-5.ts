import { onScrubMove, onScrubUp, preview, onScrubKey, onKey, onDrop } from './audio-player-interaction.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { valueText } from './audio-player-locale.js';
import { type TemplateResult, nothing } from 'lit';
import { btn, bdi, renderTimeline, renderTime, renderControls, renderMeta, renderPanels, render } from './audio-player-render.js';
import { AudioPlayerBaseBehavior4 } from './audio-player-base-behavior-4.js';

/** Behavior group 5 of the audio-player. */
export class AudioPlayerBaseBehavior5 extends AudioPlayerBaseBehavior4 {
  protected onScrubMove = (event: PointerEvent): void => onScrubMove(getAudioPlayerHost(this), event);

  protected onScrubUp = (event: PointerEvent): void => onScrubUp(getAudioPlayerHost(this), event);

  protected preview(f: number): void { preview(getAudioPlayerHost(this), f); }

  /** The text a screen reader speaks for the timeline. */
  get valueText(): string { return valueText(getAudioPlayerHost(this)); }

  protected onScrubKey = (event: KeyboardEvent): void => onScrubKey(getAudioPlayerHost(this), event);

  protected onKey = (event: KeyboardEvent): void => onKey(getAudioPlayerHost(this), event);

  protected onDrop = (event: DragEvent): void => onDrop(getAudioPlayerHost(this), event);

  protected btn(part: string, label: string, onClick: () => void, body: TemplateResult | string, pressed?: boolean, extra = '',): TemplateResult { return btn(getAudioPlayerHost(this), part, label, onClick, body, pressed, extra); }

  protected bdi(text: string): TemplateResult | string { return bdi(getAudioPlayerHost(this), text); }

  protected renderTimeline(): TemplateResult { return renderTimeline(getAudioPlayerHost(this)); }

  protected renderTime(): TemplateResult | typeof nothing { return renderTime(getAudioPlayerHost(this)); }

  protected renderControls(): TemplateResult { return renderControls(getAudioPlayerHost(this)); }

  protected renderMeta(): TemplateResult | typeof nothing { return renderMeta(getAudioPlayerHost(this)); }

  protected renderPanels(): TemplateResult { return renderPanels(getAudioPlayerHost(this)); }

  protected override render(): TemplateResult { return render(getAudioPlayerHost(this)); }
}
