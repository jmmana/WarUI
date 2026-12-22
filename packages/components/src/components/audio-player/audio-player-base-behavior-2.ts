import type { WarAudioPlayer } from './war-audio-player.js';
import { localBus, groups } from './audio-player-constants.js';
import { type PropertyValues } from 'lit';
import { getAudioPlayerClamp, getAudioPlayerGain } from './audio-player-model.js';
import { resolveSrc, loadSource, applyLoaded } from './audio-player-source.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { applyChangedProperties, syncStateAttributes, updateProgressStyles } from './audio-player-updated.js';
import { AudioPlayerBaseBehavior1 } from './audio-player-base-behavior-1.js';

/** Behavior group 2 of the audio-player. */
export class AudioPlayerBaseBehavior2 extends AudioPlayerBaseBehavior1 {
  override connectedCallback(): void {
    super.connectedCallback();
    const light = this.querySelector(':scope > audio');
    if (light && !getAudioPlayerHost(this).src) {
      getAudioPlayerHost(this).src =
        light.getAttribute('src') ??
        light.querySelector('source')?.getAttribute('src') ??
        '';
      if (light.hasAttribute('controls')) light.removeAttribute('controls');
      light.setAttribute('hidden', '');
      getAudioPlayerHost(this).trackTitle ||= light.getAttribute('title') ?? '';
    }
    const IO = this.ownerDocument.defaultView?.IntersectionObserver;
    if (IO) {
      getAudioPlayerHost(this).io = new IO((entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && getAudioPlayerHost(this).lazyLoad && getAudioPlayerHost(this).preload !== 'none') {
          getAudioPlayerHost(this).wanted = true;
          void this.loadSource();
        }
        getAudioPlayerHost(this).setVisible(visible);
      });
      getAudioPlayerHost(this).io!.observe(this);
      this.disposables.add(() => getAudioPlayerHost(this).io?.disconnect());
    }
    const doc = this.ownerDocument;
    const vis = () => getAudioPlayerHost(this).setVisible(!doc.hidden);
    doc.addEventListener('visibilitychange', vis);
    this.disposables.add(() =>
      doc.removeEventListener('visibilitychange', vis),
    );
    const unload = (event: Event) => {
      if (getAudioPlayerHost(this).warnOnUnloadWhileLive && getAudioPlayerHost(this).srcObject && getAudioPlayerHost(this).playing)
        event.preventDefault();
    };
    this.ownerDocument.defaultView?.addEventListener('beforeunload', unload);
    this.disposables.add(() =>
      this.ownerDocument.defaultView?.removeEventListener(
        'beforeunload',
        unload,
      ),
    );
    this.dir ||= 'auto';
    getAudioPlayerHost(this).restore();
  }

  override disconnectedCallback(): void {
    this.destroy();
    super.disconnectedCallback();
  }

  /** Stops everything and releases media, timers, graph and listeners. */
  destroy(): void {
    getAudioPlayerHost(this).stopFrames();
    getAudioPlayerHost(this).media.pause();
    getAudioPlayerHost(this).disposeStream?.();
    getAudioPlayerHost(this).disposeStream = undefined;
    getAudioPlayerHost(this).channel?.close();
    getAudioPlayerHost(this).channel = undefined;
    for (const set of localBus.values()) set.delete(getAudioPlayerHost(this).onSync);
    if (getAudioPlayerHost(this).objectUrl) {
      URL.revokeObjectURL?.(getAudioPlayerHost(this).objectUrl);
      getAudioPlayerHost(this).objectUrl = '';
    }
    groups.get(getAudioPlayerHost(this).playbackGroup)?.delete(this as unknown as WarAudioPlayer);
    getAudioPlayerHost(this).releaseGraph();
    this.cancelLater('sleep');
    this.cancelLater('retry');
    this.cancelLater('fade');
    getAudioPlayerHost(this).loaded = '';
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate?.(changed);
    if (changed.has('volume') || changed.has('volumeCurve')) {
      getAudioPlayerHost(this).volume = getAudioPlayerClamp(Number(getAudioPlayerHost(this).volume) || 0, 0, 1);
      getAudioPlayerHost(this).media.volume = getAudioPlayerGain(getAudioPlayerHost(this).volume, getAudioPlayerHost(this).volumeCurve);
    }
    if (changed.has('muted')) getAudioPlayerHost(this).media.muted = getAudioPlayerHost(this).muted;
    if (changed.has('playbackRate') || changed.has('preservesPitch')) {
      getAudioPlayerHost(this).media.playbackRate = getAudioPlayerHost(this).playbackRate;
      getAudioPlayerHost(this).media.preservesPitch = getAudioPlayerHost(this).preservesPitch;
    }
    if (changed.has('crossOrigin'))
      getAudioPlayerHost(this).media.crossOrigin = getAudioPlayerHost(this).crossOrigin || null;
    if (changed.has('preload')) getAudioPlayerHost(this).media.preload = getAudioPlayerHost(this).preload;
    if (changed.has('sinkId') && getAudioPlayerHost(this).sinkId) void getAudioPlayerHost(this).setSinkId(getAudioPlayerHost(this).sinkId);
    if (changed.has('zoomLevel'))
      getAudioPlayerHost(this).zoomLevel = getAudioPlayerClamp(Number(getAudioPlayerHost(this).zoomLevel) || 1, 1, 8);
    if (
      changed.has('currentTime') &&
      !getAudioPlayerHost(this).scrubbing &&
      Math.abs((getAudioPlayerHost(this).media.currentTime || 0) - getAudioPlayerHost(this).currentTime) > 0.25
    )
      getAudioPlayerHost(this).media.currentTime = getAudioPlayerHost(this).currentTime;
    if (changed.has('eqPreset') || changed.has('eqBands')) getAudioPlayerHost(this).applyEq();
    // A late feature marks these with no old value: the current cue stays.
    if (
      changed.get('cues') !== undefined ||
      changed.get('transcriptSrc') !== undefined ||
      changed.get('tracks') !== undefined
    )
      getAudioPlayerHost(this).cueIndex = -1;
  }

  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated?.(changed);
    getAudioPlayerHost(this).media.volume = getAudioPlayerGain(getAudioPlayerHost(this).volume, getAudioPlayerHost(this).volumeCurve);
    getAudioPlayerHost(this).media.muted = getAudioPlayerHost(this).muted;
    getAudioPlayerHost(this).media.playbackRate = getAudioPlayerHost(this).playbackRate;
    getAudioPlayerHost(this).media.preservesPitch = getAudioPlayerHost(this).preservesPitch;
    getAudioPlayerHost(this).syncUrl();
    if (getAudioPlayerHost(this).autoplay) void getAudioPlayerHost(this).play();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated?.(changed);
    updateProgressStyles(this.shadowRoot?.querySelector<HTMLElement>('.root'), getAudioPlayerHost(this));
    if (
      changed.has('src') ||
      changed.has('file') ||
      changed.has('srcObject') ||
      changed.has('sources') ||
      changed.has('audioDescriptionActive')
    )
      void this.loadSource();
    applyChangedProperties(getAudioPlayerHost(this), changed);
    if (changed.has('menu'))
      this.shadowRoot?.querySelector<HTMLElement>('.menu button')?.focus();
    syncStateAttributes(this, getAudioPlayerHost(this), this.locale);
  }

  protected async resolveSrc(): Promise<string> { return resolveSrc(getAudioPlayerHost(this)); }

  /** Loads the current source into the audio element. */
  async loadSource(): Promise<void> { return loadSource(getAudioPlayerHost(this)); }

  protected ensureLoaded(): Promise<void> { return applyLoaded(getAudioPlayerHost(this)); }
}
