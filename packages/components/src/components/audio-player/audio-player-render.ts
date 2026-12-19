import { html, nothing, type TemplateResult } from 'lit';
import { audioPlayerEqPresets } from './audio-player-model.js';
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
      ? host.getTf(host.hovering * total)
      : '';
  return html`<div
    class="timeline"
    part="scrubber-wrap"
    @pointermove=${host.handleScrubMove}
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
      @keydown=${host.handleScrubKey}
      @pointerdown=${host.handleScrubDown}
      @pointerup=${host.handleScrubUp}
    >
      ${host.showBuffer ? html`<div class="buffer" part="buffer"></div>` : nothing}
      <div class="fill" part="progress"></div>
      <div class="thumb" part="thumb"></div>
      ${host.showChapterTicks ? host.chapters.map((c) => html`<span class="tick" part="chapter-tick" data-time=${c.startTime} title=${c.title}></span>`) : nothing}
      ${host.annotations.map((a) => html`<button type="button" class="pin" part="annotation" data-id=${a.id} aria-label=${a.label} @click=${() => (host.seek(a.time), host.send('annotation-select', a))}></button>`)}
      ${host.clipMode ? html`<span class="clip" part="clip" data-start=${host.clipStart} data-end=${host.clipEnd}></span>` : nothing}
    </div>
    ${hover ? html`<span class="hover-time" part="hover-time">${hover}</span>` : nothing}
    ${host.buffering ? html`<span class="spinner" part="spinner" role="status" aria-label=${host.lbl('loading')}></span>` : nothing}
  </div>`;
}

/** Executes renderTime for WarAudioPlayer. */
export function renderTime(host: AudioPlayerHost): TemplateResult | typeof nothing {
  if (!host.showTime) return nothing;
  if (host.isLive)
    return html`<span class="time" part="time"
      >${host.atLiveEdge ? 'LIVE' : `-${host.getTf(host.behindLive)}`}</span
    >`;
  const left = Math.max(0, host.duration - host.currentTime);
  const text =
    host.timeDisplayMode === 'remaining-only'
      ? `-${host.getTf(left)}`
      : host.timeDisplayMode === 'elapsed-remaining'
        ? `${host.getTf(host.currentTime)} / -${host.getTf(left)}`
        : `${host.getTf(host.currentTime)} / ${host.getTf(host.duration)}`;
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

/** Executes renderControls for WarAudioPlayer. */
export function renderControls(host: AudioPlayerHost): TemplateResult {
  const L = (k: string) => host.lbl(k);
  return html`<div class="controls" part="controls">
    <slot name="actions-start"></slot>
    ${host.playlist.length > 1 ? host.renderBtn('prev-button', L('previous'), () => host.previousTrack(), '|<') : nothing}
    ${host.showSkipButtons ? host.renderBtn('skip-back-button', `${L('back')} ${host.getNf(host.skipBackwardSeconds)}`, () => host.skipBackward(), html`<slot name="skip-back-icon">-${host.getNf(host.skipBackwardSeconds)}</slot>`) : nothing}
    ${host.renderBtn('play-button', host.playing ? L('pause') : L('play'), () => host.toggle(), host.playing ? html`<slot name="pause-icon">${'\u275A\u275A'}</slot>` : html`<slot name="play-icon">${'\u25B6'}</slot>`, host.playing, 'primary')}
    ${host.renderBtn('stop-button', L('stop'), () => host.stop(), '■')}
    ${host.showSkipButtons ? host.renderBtn('skip-forward-button', `${L('forward')} ${host.getNf(host.skipForwardSeconds)}`, () => host.skipForward(), html`<slot name="skip-forward-icon">+${host.getNf(host.skipForwardSeconds)}</slot>`) : nothing}
    ${host.playlist.length > 1 ? host.renderBtn('next-button', L('next'), () => host.nextTrack(), '>|') : nothing}
    ${host.playlist.length > 1 ? host.renderBtn('shuffle-button', 'Shuffle', () => host.toggleShuffle(), 'S', host.shuffle) : nothing}
    ${host.renderBtn('loop-button', `Loop: ${host.loop}`, () => host.cycleLoop(), host.loop === 'none' ? 'L0' : host.loop === 'one' ? 'L1' : 'LA', host.loop !== 'none')}
    ${
      host.showSpeed
        ? html`<select
            class="speed"
            part="speed"
            aria-label=${L('speed')}
            @change=${(e: Event) => host.setPlaybackRate(Number((e.target as HTMLSelectElement).value))}
          >
            ${host.playbackRates.map((r) => html`<option value=${r} ?selected=${r === host.playbackRate}>${host.getNf(r)}x</option>`)}
          </select>`
        : nothing
    }
    ${
      host.showVolume
        ? html`${host.renderBtn('mute-button', host.muted ? L('unmute') : L('mute'), () => host.toggleMute(), html`<slot name="volume-icon">${host.muted ? 'x' : 'v'}</slot>`, host.muted)}
          ${host.showVolumeSlider ? html`<input class="volume" part="volume" type="range" min="0" max="1" step="0.01" aria-label=${L('volume')} .value=${String(host.effectiveVolume)} @input=${(e: Event) => host.setVolume(Number((e.target as HTMLInputElement).value))} />` : nothing}`
        : nothing
    }
    ${host.showDownloadButton ? host.renderBtn('download-button', L('download'), () => host.download(), 'DL') : nothing}
    ${host.showSleepTimer ? html`<button type="button" class="btn sleep" part="sleep-button" aria-label="Sleep timer" @click=${() => host.setSleepTimer(host.sleepRemaining ? null : 15)}>${host.sleepRemaining > 0 ? host.getTf(host.sleepRemaining) : 'Zz'}</button>` : nothing}
    ${
      host.showEq
        ? html`<select
            class="eq"
            part="eq"
            aria-label="Equalizer"
            @change=${(e: Event) => (host.eqPreset = (e.target as HTMLSelectElement).value)}
          >
            ${[...Object.keys(audioPlayerEqPresets), 'custom'].map((p) => html`<option value=${p} ?selected=${p === host.eqPreset}>${p}</option>`)}
          </select>`
        : nothing
    }
    ${
      host.showOutputDeviceSelector
        ? html`<select
            class="sink"
            part="sink"
            aria-label="Output device"
            @change=${(e: Event) => void host.setSinkId((e.target as HTMLSelectElement).value)}
          >
            <option value="">Default</option>
          </select>`
        : nothing
    }
    ${host.chapters.length && host.showChapterList ? host.renderBtn('chapters-button', L('chapters'), () => ((host.menu = host.menu === 'chapters' ? '' : 'chapters'), host.requestUpdate()), 'Ch', host.menu === 'chapters', 'opener') : nothing}
    ${host.audioDescriptionSrc ? host.renderBtn('ad-button', L('ad'), () => host.toggleAudioDescription(), 'AD', host.audioDescriptionActive) : nothing}
    ${host.renderBtn('help-button', L('shortcuts'), () => (host.showShortcutsHelp = !host.showShortcutsHelp), '?', host.showShortcutsHelp)}
    <slot name="actions-end"></slot>
    ${host.dismissible ? host.renderBtn('dismiss-button', 'Close', () => host.send('dismiss', {}), 'x') : nothing}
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
  const date = host.publishedAt
    ? new Intl.DateTimeFormat(host.locale || host.language, {
        dateStyle: 'medium',
        ...(host.calendar ? { calendar: host.calendar } : {}),
        ...(host.timeZone ? { timeZone: host.timeZone } : {}),
        ...(host.dateFormat ?? {}),
      }).format(new Date(host.publishedAt))
    : '';
  return html`${art}
    <div class="meta" part="meta">
      <span
        class=${`title ${host.marqueeTitle && !host.reduced ? 'marquee' : ''}`}
        part="title"
        >${host.getBdi(host.displayTitle)}</span
      >
      <span class="artist" part="artist"
        >${host.getBdi(host.artist)}${date ? html` <time>${date}</time>` : nothing}</span
      >
      ${host.badge ? html`<span class="badge" part="badge">${host.badge}</span>` : nothing}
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
    @keydown=${host.handleKey}
    @dragover=${(e: Event) => host.allowFileDrop && e.preventDefault()}
    @drop=${host.handleDrop}
  >
    ${host.ambientBackdrop && host.artwork ? html`<img class="ambient" part="ambient" src=${host.artwork} alt="" aria-hidden="true" />` : nothing}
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
            ${host.renderBtn('play-button', host.playing ? host.lbl('pause') : host.lbl('play'), () => host.toggle(), host.playing ? '❚❚' : '▶', host.playing, 'primary')}${host.renderBtn('expand-button', 'Expand', () => ((host.expanded = true), host.send('expand-change', { expanded: true })), '^')}
          </div>`
    }
    <div class="sr-only" role="status" aria-live="polite">
      ${host.statusText}
    </div>
  </div>`;
}
