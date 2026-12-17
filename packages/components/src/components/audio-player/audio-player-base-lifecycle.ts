import type { WarAudioPlayer } from './war-audio-player.js';
import type { PropertyValues } from 'lit';
import { audioPlayerClamp, audioPlayerGain } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { groups } from './audio-player-shared.js';
import { localBus } from './audio-player-shared.js';
import type { WarAudioPlayerSource } from './audio-player-types.js';
import { AudioPlayerTextBase } from './audio-player-base-text.js';

/** Holds the connection lifecycle, updates, source loading and teardown. */
export abstract class AudioPlayerLifecycleBase extends AudioPlayerTextBase {
  /** Delay before automatic retry number n, in milliseconds. */
  static retryDelay(n: number): number {
    return 500 * 2 ** n;
  }


  /** Marks the player as shown or hidden; hidden players stop drawing. */
  setVisible(visible: boolean): void {
    const host = getAudioPlayerHost(this);
    this.visible = visible;
    if (visible && this.playing) host.startFrames();
    else host.stopFrames();
  }


  // ---------- lifecycle ----------
  override connectedCallback(): void {
    const host = getAudioPlayerHost(this);
    super.connectedCallback();
    const light = this.querySelector(':scope > audio');
    if (light && !this.src) {
      this.src =
        light.getAttribute('src') ??
        light.querySelector('source')?.getAttribute('src') ??
        '';
      if (light.hasAttribute('controls')) light.removeAttribute('controls');
      light.setAttribute('hidden', '');
      this.trackTitle ||= light.getAttribute('title') ?? '';
    }
    const IO = this.ownerDocument.defaultView?.IntersectionObserver;
    if (IO) {
      host.io = new IO((entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && this.lazyLoad && this.preload !== 'none') {
          host.wanted = true;
          void this.loadSource();
        }
        this.setVisible(visible);
      });
      host.io.observe(this);
      this.disposables.add(() => host.io?.disconnect());
    }
    const doc = this.ownerDocument;
    const vis = () => this.setVisible(!doc.hidden);
    doc.addEventListener('visibilitychange', vis);
    this.disposables.add(() =>
      doc.removeEventListener('visibilitychange', vis),
    );
    const unload = (event: Event) => {
      if (this.warnOnUnloadWhileLive && this.srcObject && this.playing)
        event.preventDefault();
    };
    this.ownerDocument.defaultView?.addEventListener('beforeunload', unload);
    this.disposables.add(() =>
      this.ownerDocument.defaultView?.removeEventListener(
        'beforeunload',
        unload,
      ),
    );
    host.restore();
  }

  override disconnectedCallback(): void {
    this.destroy();
    super.disconnectedCallback();
  }

    /** Writes the progress, buffered and volume CSS variables. */
  private syncRootVars(): void {
    const root = this.shadowRoot?.querySelector<HTMLElement>('.root');
    if (root) {
      const total = this.duration > 0 ? this.duration : 0;
      root.style.setProperty(
        '--_progress',
        `${total ? (this.currentTime / total) * 100 : 0}%`,
      );
      const b = this.buffered.at(-1);
      root.style.setProperty(
        '--_buffered',
        `${total && b ? (b[1] / total) * 100 : 0}%`,
      );
      root.style.setProperty('--_volume', `${this.effectiveVolume * 100}%`);
    }
  }

  /** Mirrors the state onto the host attributes. */
  private syncStateAttributes(): void {
    this.toggleAttribute('data-reduced', this.reduced);
    this.setAttribute('data-war-state', this.state);
    this.setAttribute('data-war-muted', String(this.muted));
    this.setAttribute('data-war-variant', this.variant);
    this.setAttribute('data-resolved-dir', this.resolvedDir);
  }

/** Stops everything and releases media, timers, graph and listeners. */
  destroy(): void {
    const host = getAudioPlayerHost(this);
    host.stopFrames();
    this.media.pause();
    host.disposeStream?.();
    host.disposeStream = undefined;
    host.channel?.close();
    host.channel = undefined;
    for (const set of localBus.values()) set.delete(host.onSync);
    if (host.objectUrl) {
      URL.revokeObjectURL?.(host.objectUrl);
      host.objectUrl = '';
    }
    groups.get(this.playbackGroup)?.delete(this as unknown as WarAudioPlayer);
    host.releaseGraph();
    this.cancelLater('sleep');
    this.cancelLater('retry');
    this.cancelLater('fade');
    host.loaded = '';
  }


  protected override willUpdate(changed: PropertyValues): void {
    const host = getAudioPlayerHost(this);
    super.willUpdate?.(changed);
    if (changed.has('volume') || changed.has('volumeCurve')) {
      this.volume = audioPlayerClamp(Number(this.volume) || 0, 0, 1);
      this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    }
    if (changed.has('muted')) this.media.muted = this.muted;
    if (changed.has('playbackRate') || changed.has('preservesPitch')) {
      this.media.playbackRate = this.playbackRate;
      this.media.preservesPitch = this.preservesPitch;
    }
    if (changed.has('crossOrigin'))
      this.media.crossOrigin = this.crossOrigin || null;
    if (changed.has('preload')) this.media.preload = this.preload;
    if (changed.has('sinkId') && this.sinkId) void host.setSinkId(this.sinkId);
    if (changed.has('zoomLevel'))
      this.zoomLevel = audioPlayerClamp(Number(this.zoomLevel) || 1, 1, 8);
    if (
      changed.has('currentTime') &&
      !host.scrubbing &&
      Math.abs((this.media.currentTime || 0) - this.currentTime) > 0.25
    )
      this.media.currentTime = this.currentTime;
    if (changed.has('eqPreset') || changed.has('eqBands')) host.applyEq();
    if (
      changed.has('cues') ||
      changed.has('transcriptSrc') ||
      changed.has('tracks')
    )
      host.cueIndex = -1;
  }

  protected override firstUpdated(changed: PropertyValues): void {
    const host = getAudioPlayerHost(this);
    super.firstUpdated?.(changed);
    this.media.volume = audioPlayerGain(this.volume, this.volumeCurve);
    this.media.muted = this.muted;
    this.media.playbackRate = this.playbackRate;
    this.media.preservesPitch = this.preservesPitch;
    host.syncUrl();
    if (this.autoplay) void host.play();
  }

  protected override updated(changed: PropertyValues): void {
    const host = getAudioPlayerHost(this);
    super.updated?.(changed);
    this.syncRootVars();
    if (
      changed.has('src') ||
      changed.has('file') ||
      changed.has('srcObject') ||
      changed.has('sources') ||
      changed.has('audioDescriptionActive')
    )
      void this.loadSource();
    if (changed.has('transcriptSrc') && this.transcriptSrc)
      void host.fetchCues(this.transcriptSrc);
    if (changed.has('activeTrackLang') && this.activeTrackLang)
      void host.setCaptionTrack(this.activeTrackLang);
    if (changed.has('playlist') || changed.has('activeTrackIndex'))
      host.syncTrack();
    if (changed.has('chapters') || changed.has('currentTime'))
      host.syncChapter();
    if (changed.has('sleepTimerMinutes') && this.sleepTimerMinutes)
      host.setSleepTimer(this.sleepTimerMinutes);
    if (changed.has('playbackGroup')) host.joinGroup();
    if (changed.has('crossTabSync') || changed.has('syncChannel'))
      host.openChannel();
    if (changed.has('peaks') || changed.has('src')) host.maybePeaks();
    if (
      changed.has('trackTitle') ||
      changed.has('artist') ||
      changed.has('artwork') ||
      changed.has('enableMediaSession')
    )
      host.mediaSession();
    if (changed.has('showSpeed') || changed.has('visualizer'))
      host.stopFrames();
    if (changed.has('menu'))
      this.shadowRoot?.querySelector<HTMLElement>('.menu button')?.focus();
    this.syncStateAttributes();
    const layout = `${this.locale}|${this.resolvedDir}`;
    if (host.lastLayout && layout !== host.lastLayout)
      this.send('locale-change', {
        locale: this.locale,
        dir: this.resolvedDir,
      });
    host.lastLayout = layout;
  }


  // ---------- media loading ----------
  private async resolveSrc(): Promise<string> {
    const host = getAudioPlayerHost(this);
    if (this.srcObject) return '';
    if (this.file) {
      if (host.objectUrl) URL.revokeObjectURL?.(host.objectUrl);
      host.objectUrl = URL.createObjectURL?.(this.file) ?? '';
      return host.objectUrl;
    }
    let url =
      this.audioDescriptionActive && this.audioDescriptionSrc
        ? this.audioDescriptionSrc
        : this.src;
    if (!url && this.sources.length) {
      const pick =
        this.sources.find((x) => !x.type || this.media.canPlayType?.(x.type)) ??
        this.sources[0];
      host.sourceIndex = Math.max(
        0,
        this.sources.indexOf(pick as WarAudioPlayerSource),
      );
      this.activeCodec = pick?.type ?? '';
      url = pick?.src ?? '';
    }
    if (url && this.authHeaders) {
      const get =
        this.fetchAudio ??
        (async (u: string, h: Record<string, string>) =>
          (await fetch(u, { headers: h, credentials: 'include' })).blob());
      const blob = await get(url, this.authHeaders);
      if (host.objectUrl) URL.revokeObjectURL?.(host.objectUrl);
      host.objectUrl = URL.createObjectURL?.(blob) ?? url;
      return host.objectUrl;
    }
    return url;
  }

  /** Loads the current source into the audio element. */
  async loadSource(): Promise<void> {
    const host = getAudioPlayerHost(this);
    if (this.srcObject) {
      this.media.srcObject = this.srcObject;
      host.loaded = 'stream';
      return;
    }
    if (this.lazyLoad && !host.wanted) return;
    const url = await this.resolveSrc();
    if (!url || url === host.loaded) return;
    host.loaded = url;
    host.disposeStream?.();
    host.disposeStream = undefined;
    const keep =
      this.audioDescriptionActive || host.adResume ? host.adResume : 0;
    this.media.src = url;
    this.media.load?.();
    host.disposeStream = this.streamLoader?.(url, this.media) ?? undefined;
    if (keep) host.seek(keep);
    host.adResume = 0;
    if (this.extractMetadata) void host.readMetadata(url);
    host.maybePeaks();
    host.mediaSession();
  }

  private ensureLoaded(): Promise<void> {
    const host = getAudioPlayerHost(this);
    if (!host.loaded) return this.loadSource();
    return Promise.resolve();
  }
}
