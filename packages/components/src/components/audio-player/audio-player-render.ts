import { html, nothing, type TemplateResult } from 'lit';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Executes btn for WarAudioPlayer. */
export function renderBtn(host: AudioPlayerHost, part: string, label: string, onClick: () => void, body: TemplateResult | string, pressed?: boolean, extra = '',): TemplateResult {
  return html`<button
type="button"
part=${part}
class=${`btn ${part} ${extra}`.trim()}
data-opener=${extra.includes('opener') ? '' : nothing}
aria-label=${label}
title=${label}
aria-pressed=${pressed === undefined ? nothing : String(pressed)}
@click=${onClick}
>
${body}
</button>`;
}

/** Executes bdi for WarAudioPlayer. */
export function getBdi(host: AudioPlayerHost, text: string): TemplateResult | string {
  return host.isolateBidi ? html`<bdi>${text}</bdi>` : text;
}

/** Executes renderTimeline for WarAudioPlayer. */
export function renderTimeline(host: AudioPlayerHost): TemplateResult {
  const total = host.duration;
  const hover =
    host.hovering >= 0 && host.showHoverTime
      ? host.tf(host.hovering * total)
      : '';
  return html`<div
class="timeline"
part="scrubber-wrap"
@pointermove=${host.onScrubMove}
@pointerleave=${() => ((host.hovering = -1), host.requestUpdate())}
>
${host.feature('visualizer') ? host.renderFeature('visualizer', 'wave') : html`<svg class="wave" part="waveform" aria-hidden="true"></svg>`}
<div
class="track"
part="scrubber"
role="slider"
tabindex="0"
aria-label=${host.lbl('seek')}
aria-valuemin="0"
aria-valuemax=${Math.floor(total)}
aria-valuenow=${Math.floor(host.currentTime)}
aria-valuetext=${host.valueText}
@keydown=${host.onScrubKey}
@pointerdown=${host.onScrubDown}
@pointerup=${host.onScrubUp}
>
${host.showBuffer ? html`<div class="buffer" part="buffer"></div>` : nothing}
<div class="fill" part="progress"></div>
<div class="thumb" part="thumb"></div>
${host.renderFeature('panels', 'ticks')}
${host.renderFeature('extras', 'marks')}
</div>
${hover ? html`<span class="hover-time" part="hover-time">${hover}</span>` : nothing}
${host.renderFeature('extras', 'spinner')}
</div>`;
}

/** Executes renderTime for WarAudioPlayer. */
export function renderTime(host: AudioPlayerHost): TemplateResult | typeof nothing {
  if (!host.showTime) return nothing;
  if (host.isLive) return host.renderFeature('extras', 'live') as TemplateResult;
  const left = Math.max(0, host.duration - host.currentTime);
  const text =
    host.timeDisplayMode === 'remaining-only'
      ? `-${host.tf(left)}`
      : host.timeDisplayMode === 'elapsed-remaining'
        ? `${host.tf(host.currentTime)} / -${host.tf(left)}`
        : `${host.tf(host.currentTime)} / ${host.tf(host.duration)}`;
  return html`<button
type="button"
class="time"
part="time"
aria-label=${text}
@click=${() => host.toggleTimeDisplayMode()}
>
${text}
</button>`;
}

/** Renders the mute button and volume slider. */
function renderVolume(host: AudioPlayerHost) {
  const L = (k: string) => host.lbl(k);
  return host.showVolume
        ? html`${host.btn('mute-button', host.muted ? L('unmute') : L('mute'), () => host.toggleMute(), html`<slot name="volume-icon">${host.muted ? 'x' : 'v'}</slot>`, host.muted)}
${host.showVolumeSlider ? html`<input class="volume" part="volume" type="range" min="0" max="1" step="0.01" aria-label=${L('volume')} .value=${String(host.effectiveVolume)} @input=${(e: Event) => host.setVolume(Number((e.target as HTMLInputElement).value))} />` : nothing}`
        : nothing;
}

/** Executes renderControls for WarAudioPlayer. */
export function renderControls(host: AudioPlayerHost): TemplateResult {
  const L = (k: string) => host.lbl(k);
  return html`<div class="controls" part="controls">
<slot name="actions-start"></slot>
${host.renderFeature('playlist', 'prev')}
${host.renderFeature('extras', 'skip-back')}
${host.btn('play-button', host.playing ? L('pause') : L('play'), () => host.toggle(), host.playing ? html`<slot name="pause-icon">${'\u275A\u275A'}</slot>` : html`<slot name="play-icon">${'\u25B6'}</slot>`, host.playing, 'primary')}
${host.btn('stop-button', L('stop'), () => host.stop(), '■')}
${host.renderFeature('extras', 'skip-forward')}
${host.renderFeature('playlist', 'next')}
${host.btn('loop-button', `Loop: ${host.loop}`, () => host.cycleLoop(), host.loop === 'none' ? 'L0' : host.loop === 'one' ? 'L1' : 'LA', host.loop !== 'none')}
${host.renderFeature('extras', 'speed')}
${renderVolume(host)}
${host.renderFeature('extras', 'tools')}
${host.renderFeature('panels', 'button')}
${host.renderFeature('extras', 'ad')}
${host.btn('help-button', L('shortcuts'), () => (host.showShortcutsHelp = !host.showShortcutsHelp), '?', host.showShortcutsHelp)}
<slot name="actions-end"></slot>
${host.renderFeature('extras', 'dismiss')}
</div>`;
}

/** Executes renderMeta for WarAudioPlayer. */
export function renderMeta(host: AudioPlayerHost): TemplateResult | typeof nothing {
  const art =
    host.showArtwork && host.variant !== 'minimal'
      ? host.artwork
        ? html`<img
class=${`art ${host.spinArtwork && host.playing && !host.reduced ? 'spin' : ''}`}
part="artwork"
data-shape=${host.artworkShape}
src=${host.artwork}
alt=${host.artworkAlt}
/>`
        : html`<span
class="art fallback"
part="artwork"
data-shape=${host.artworkShape}
aria-hidden="true"
>${(host.trackTitle || '♪').slice(0, 1).toUpperCase()}</span
>`
      : nothing;
  return html`${art}
<div class="meta" part="meta">
<span
class=${`title ${host.marqueeTitle && !host.reduced ? 'marquee' : ''}`}
part="title"
>${host.bdi(host.displayTitle)}</span
>
<span class="artist" part="artist"
>${host.bdi(host.artist)}${host.renderFeature('extras', 'date')}</span
>
${host.renderFeature('extras', 'badge')}
<slot name="metadata-extra"></slot>
</div>`;
}

/** Executes renderPanels for WarAudioPlayer. */
export function renderPanels(host: AudioPlayerHost): TemplateResult {
  return html`${host.renderFeature('transcript')}
${host.renderFeature('panels')} ${host.renderFeature('playlist')}
${host.renderFeature('visualizer', 'meter')}
${host.autoplayBlockedState && host.muted ? html`<button type="button" class="unmute" part="unmute-prompt" @click=${() => host.toggleMute()}>${host.lbl('tapToUnmute')}</button>` : nothing}
${host.error ? html`<div class="error" part="error" role="alert">${host.error} <button type="button" @click=${() => host.retry()}>${host.lbl('retry')}</button></div>` : nothing}`;
}

/** Executes render for WarAudioPlayer. */
export function render(host: AudioPlayerHost): TemplateResult {
  if (host.loading)
    return html`<div
class="root skeleton"
part="base"
aria-busy="true"
role="status"
></div>`;
  const name = host.ariaLabelledby
    ? undefined
    : host.label || host.trackTitle || host.lbl('player');
  return html`<div
class=${`root v-${host.variant}`}
part="base"
role="region"
dir=${host.resolvedDir}
lang=${host.locale || nothing}
aria-label=${name ?? nothing}
aria-labelledby=${host.ariaLabelledby || nothing}
data-expanded=${String(host.expanded)}
data-live=${String(host.isLive)}
@keydown=${host.onKey}
@dragover=${(e: Event) => host.allowFileDrop && e.preventDefault()}
@drop=${host.onDrop}
>
${host.renderFeature('variant')}
${host.media}
<div class="head">${host.renderMeta()}</div>
${
      host.variant === 'minimal' || host.expanded
        ? html`${host.renderTimeline()}
<div class="row">
${host.renderControls()}${host.renderTime()}
</div>
${host.renderPanels()}`
        : html`<div class="row">
${host.btn('play-button', host.playing ? host.lbl('pause') : host.lbl('play'), () => host.toggle(), host.playing ? '❚❚' : '▶', host.playing, 'primary')}${host.btn('expand-button', host.lbl('expand'), () => ((host.expanded = true), host.send('expand-change', { expanded: true })), '^')}
</div>`
    }
<div class="sr-only" role="status" aria-live="polite">
${host.statusText}
</div>
</div>`;
}
