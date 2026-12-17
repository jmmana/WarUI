import { type TemplateResult, html, nothing } from 'lit';
import { audioPlayerEqPresets } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { AudioPlayerInputBase } from './audio-player-base-input.js';

/** Holds the template rendering of the player. */
export abstract class AudioPlayerRenderBase extends AudioPlayerInputBase {
  // ---------- render ----------
  private btn(
    part: string,
    label: string,
    onClick: () => void,
    body: TemplateResult | string,
    pressed?: boolean,
    extra = '',
  ): TemplateResult {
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

  private bdi(text: string): TemplateResult | string {
    return this.isolateBidi ? html`<bdi>${text}</bdi>` : text;
  }

  private renderTimeline(): TemplateResult {
    const host = getAudioPlayerHost(this);
    const total = this.duration;
    const hover =
      this.hovering >= 0 && this.showHoverTime
        ? host.tf(this.hovering * total)
        : '';
    return html`<div
      class="timeline"
      part="scrubber-wrap"
      @pointermove=${host.onScrubMove}
      @pointerleave=${() => ((this.hovering = -1), this.requestUpdate())}
    >
      ${this.feature('visualizer') ? this.renderFeature('visualizer', 'wave') : html`<svg class="wave" part="waveform" aria-hidden="true"></svg>`}
      <div
        class="track"
        part="scrubber"
        role="slider"
        tabindex="0"
        aria-label=${this.lbl('seek')}
        aria-valuemin="0"
        aria-valuemax=${Math.floor(total)}
        aria-valuenow=${Math.floor(this.currentTime)}
        aria-valuetext=${this.valueText}
        @keydown=${host.onScrubKey}
        @pointerdown=${host.onScrubDown}
        @pointerup=${host.onScrubUp}
      >
        ${this.showBuffer ? html`<div class="buffer" part="buffer"></div>` : nothing}
        <div class="fill" part="progress"></div>
        <div class="thumb" part="thumb"></div>
        ${this.showChapterTicks ? this.chapters.map((c) => html`<span class="tick" part="chapter-tick" data-time=${c.startTime} title=${c.title}></span>`) : nothing}
        ${this.annotations.map((a) => html`<button type="button" class="pin" part="annotation" data-id=${a.id} aria-label=${a.label} @click=${() => (this.seek(a.time), this.send('annotation-select', a))}></button>`)}
        ${this.clipMode ? html`<span class="clip" part="clip" data-start=${this.clipStart} data-end=${this.clipEnd}></span>` : nothing}
      </div>
      ${hover ? html`<span class="hover-time" part="hover-time">${hover}</span>` : nothing}
      ${this.buffering ? html`<span class="spinner" part="spinner" role="status" aria-label=${this.lbl('loading')}></span>` : nothing}
    </div>`;
  }

  private renderTime(): TemplateResult | typeof nothing {
    const host = getAudioPlayerHost(this);
    if (!this.showTime) return nothing;
    if (this.isLive)
      return html`<span class="time" part="time"
        >${this.atLiveEdge ? 'LIVE' : `-${host.tf(this.behindLive)}`}</span
      >`;
    const left = Math.max(0, this.duration - this.currentTime);
    const text =
      this.timeDisplayMode === 'remaining-only'
        ? `-${host.tf(left)}`
        : this.timeDisplayMode === 'elapsed-remaining'
          ? `${host.tf(this.currentTime)} / -${host.tf(left)}`
          : `${host.tf(this.currentTime)} / ${host.tf(this.duration)}`;
    return html`<button
      type="button"
      class="time"
      part="time"
      aria-label=${text}
      @click=${() => this.toggleTimeDisplayMode()}
    >
      ${text}
    </button>`;
  }

  /** Renders the speed selector. */
  private renderSpeedSelect(): TemplateResult | typeof nothing {
    const host = getAudioPlayerHost(this);
    const L = (k: string) => this.lbl(k);
    return this.showSpeed
          ? html`<select
              class="speed"
              part="speed"
              aria-label=${L('speed')}
              @change=${(e: Event) => this.setPlaybackRate(Number((e.target as HTMLSelectElement).value))}
            >
              ${this.playbackRates.map((r) => html`<option value=${r} ?selected=${r === this.playbackRate}>${host.nf(r)}x</option>`)}
            </select>`
          : nothing;
  }

  /** Renders the mute button and volume slider. */
  private renderVolumeControls(): TemplateResult | typeof nothing {
    const host = getAudioPlayerHost(this);
    const L = (k: string) => this.lbl(k);
    return this.showVolume
          ? html`${this.btn('mute-button', this.muted ? L('unmute') : L('mute'), () => this.toggleMute(), html`<slot name="volume-icon">${this.muted ? 'x' : 'v'}</slot>`, this.muted)}
            ${this.showVolumeSlider ? html`<input class="volume" part="volume" type="range" min="0" max="1" step="0.01" aria-label=${L('volume')} .value=${String(this.effectiveVolume)} @input=${(e: Event) => this.setVolume(Number((e.target as HTMLInputElement).value))} />` : nothing}`
          : nothing;
  }

  /** Renders the equalizer preset selector. */
  private renderEqSelect(): TemplateResult | typeof nothing {
    const host = getAudioPlayerHost(this);
    const L = (k: string) => this.lbl(k);
    return this.showEq
          ? html`<select
              class="eq"
              part="eq"
              aria-label="Equalizer"
              @change=${(e: Event) => (this.eqPreset = (e.target as HTMLSelectElement).value)}
            >
              ${[...Object.keys(audioPlayerEqPresets), 'custom'].map((p) => html`<option value=${p} ?selected=${p === this.eqPreset}>${p}</option>`)}
            </select>`
          : nothing;
  }

  /** Renders the output device selector. */
  private renderSinkSelect(): TemplateResult | typeof nothing {
    const host = getAudioPlayerHost(this);
    const L = (k: string) => this.lbl(k);
    return this.showOutputDeviceSelector
          ? html`<select
              class="sink"
              part="sink"
              aria-label="Output device"
              @change=${(e: Event) => void this.setSinkId((e.target as HTMLSelectElement).value)}
            >
              <option value="">Default</option>
            </select>`
          : nothing;
  }

  private renderControls(): TemplateResult {
    const host = getAudioPlayerHost(this);
    const L = (k: string) => this.lbl(k);
    return html`<div class="controls" part="controls">
      <slot name="actions-start"></slot>
      ${this.playlist.length > 1 ? this.btn('prev-button', L('previous'), () => this.previousTrack(), '|<') : nothing}
      ${this.showSkipButtons ? this.btn('skip-back-button', `${L('back')} ${host.nf(this.skipBackwardSeconds)}`, () => this.skipBackward(), html`<slot name="skip-back-icon">-${host.nf(this.skipBackwardSeconds)}</slot>`) : nothing}
      ${this.btn('play-button', this.playing ? L('pause') : L('play'), () => this.toggle(), this.playing ? html`<slot name="pause-icon">${'\u275A\u275A'}</slot>` : html`<slot name="play-icon">${'\u25B6'}</slot>`, this.playing, 'primary')}
      ${this.btn('stop-button', L('stop'), () => this.stop(), '■')}
      ${this.showSkipButtons ? this.btn('skip-forward-button', `${L('forward')} ${host.nf(this.skipForwardSeconds)}`, () => this.skipForward(), html`<slot name="skip-forward-icon">+${host.nf(this.skipForwardSeconds)}</slot>`) : nothing}
      ${this.playlist.length > 1 ? this.btn('next-button', L('next'), () => this.nextTrack(), '>|') : nothing}
      ${this.playlist.length > 1 ? this.btn('shuffle-button', 'Shuffle', () => this.toggleShuffle(), 'S', this.shuffle) : nothing}
      ${this.btn('loop-button', `Loop: ${this.loop}`, () => this.cycleLoop(), this.loop === 'none' ? 'L0' : this.loop === 'one' ? 'L1' : 'LA', this.loop !== 'none')}
      ${this.renderSpeedSelect()}
      ${this.renderVolumeControls()}
      ${this.showDownloadButton ? this.btn('download-button', L('download'), () => this.download(), 'DL') : nothing}
      ${this.showSleepTimer ? html`<button type="button" class="btn sleep" part="sleep-button" aria-label="Sleep timer" @click=${() => this.setSleepTimer(this.sleepRemaining ? null : 15)}>${this.sleepRemaining > 0 ? host.tf(this.sleepRemaining) : 'Zz'}</button>` : nothing}
      ${this.renderEqSelect()}
      ${this.renderSinkSelect()}
      ${this.chapters.length && this.showChapterList ? this.btn('chapters-button', L('chapters'), () => ((this.menu = this.menu === 'chapters' ? '' : 'chapters'), this.requestUpdate()), 'Ch', this.menu === 'chapters', 'opener') : nothing}
      ${this.audioDescriptionSrc ? this.btn('ad-button', L('ad'), () => this.toggleAudioDescription(), 'AD', this.audioDescriptionActive) : nothing}
      ${this.btn('help-button', L('shortcuts'), () => (this.showShortcutsHelp = !this.showShortcutsHelp), '?', this.showShortcutsHelp)}
      <slot name="actions-end"></slot>
      ${this.dismissible ? this.btn('dismiss-button', 'Close', () => this.send('dismiss', {}), 'x') : nothing}
    </div>`;
  }

  private renderMeta(): TemplateResult | typeof nothing {
    const art =
      this.showArtwork && this.variant !== 'minimal'
        ? this.artwork
          ? html`<img
              class=${`art ${this.spinArtwork && this.playing && !this.reduced ? 'spin' : ''}`}
              part="artwork"
              data-shape=${this.artworkShape}
              src=${this.artwork}
              alt=${this.artworkAlt}
            />`
          : html`<span
              class="art fallback"
              part="artwork"
              data-shape=${this.artworkShape}
              aria-hidden="true"
              >${(this.trackTitle || '♪').slice(0, 1).toUpperCase()}</span
            >`
        : nothing;
    const date = this.publishedAt
      ? new Intl.DateTimeFormat(this.locale || this.language, {
          dateStyle: 'medium',
          ...(this.calendar ? { calendar: this.calendar } : {}),
          ...(this.timeZone ? { timeZone: this.timeZone } : {}),
          ...(this.dateFormat ?? {}),
        }).format(new Date(this.publishedAt))
      : '';
    return html`${art}
      <div class="meta" part="meta">
        <span
          class=${`title ${this.marqueeTitle && !this.reduced ? 'marquee' : ''}`}
          part="title"
          >${this.bdi(this.displayTitle)}</span
        >
        <span class="artist" part="artist"
          >${this.bdi(this.artist)}${date ? html` <time>${date}</time>` : nothing}</span
        >
        ${this.badge ? html`<span class="badge" part="badge">${this.badge}</span>` : nothing}
        <slot name="metadata-extra"></slot>
      </div>`;
  }

  private renderPanels(): TemplateResult {
    const host = getAudioPlayerHost(this);
    return html`${this.renderFeature('transcript')}
    ${this.renderFeature('panels')} ${this.renderFeature('playlist')}
    ${this.renderFeature('visualizer', 'meter')}
    ${host.autoplayBlockedState && this.muted ? html`<button type="button" class="unmute" part="unmute-prompt" @click=${() => this.toggleMute()}>${this.lbl('tapToUnmute')}</button>` : nothing}
    ${this.error ? html`<div class="error" part="error" role="alert">${this.error} <button type="button" @click=${() => this.retry()}>${this.lbl('retry')}</button></div>` : nothing}`;
  }

  protected override render(): TemplateResult {
    const host = getAudioPlayerHost(this);
    if (this.loading)
      return html`<div
        class="root skeleton"
        part="base"
        aria-busy="true"
        role="status"
      ></div>`;
    const name = this.ariaLabelledby
      ? undefined
      : this.label || this.trackTitle || this.lbl('player');
    return html`<div
      class=${`root v-${this.variant}`}
      part="base"
      role="region"
      dir=${this.resolvedDir}
      lang=${this.locale || nothing}
      aria-label=${name ?? nothing}
      aria-labelledby=${this.ariaLabelledby || nothing}
      data-expanded=${String(this.expanded)}
      data-live=${String(this.isLive)}
      @keydown=${host.onKey}
      @dragover=${(e: Event) => this.allowFileDrop && e.preventDefault()}
      @drop=${host.onDrop}
    >
      ${this.ambientBackdrop && this.artwork ? html`<img class="ambient" part="ambient" src=${this.artwork} alt="" aria-hidden="true" />` : nothing}
      ${this.media}
      <div class="head">${this.renderMeta()}</div>
      ${
        this.variant === 'minimal' || this.expanded
          ? html`${this.renderTimeline()}
              <div class="row">
                ${this.renderControls()}${this.renderTime()}
              </div>
              ${this.renderPanels()}`
          : html`<div class="row">
              ${this.btn('play-button', this.playing ? this.lbl('pause') : this.lbl('play'), () => this.toggle(), this.playing ? '❚❚' : '▶', this.playing, 'primary')}${this.btn('expand-button', 'Expand', () => ((this.expanded = true), this.send('expand-change', { expanded: true })), '^')}
            </div>`
      }
      <div class="sr-only" role="status" aria-live="polite">
        ${host.statusText}
      </div>
    </div>`;
  }
}
