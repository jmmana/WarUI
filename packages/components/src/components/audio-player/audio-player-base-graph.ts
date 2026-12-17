import { audioPlayerEqPresets, audioPlayerLevel, audioPlayerPeaks, audioPlayerParseId3 } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { audioPlayerShared } from './audio-player-shared.js';
import { peakCache } from './audio-player-shared.js';
import type { WarAudioPlayerGraph } from './audio-player-types.js';
import { AudioPlayerSyncBase } from './audio-player-base-sync.js';

/** Holds the audio graph, level meter and waveform peaks. */
export abstract class AudioPlayerGraphBase extends AudioPlayerSyncBase {
  // ---------- Web Audio ----------
  private makeContext(): AudioContext | undefined {
    if (this.audioContextFactory) return this.audioContextFactory();
    const C = (globalThis as { AudioContext?: new () => AudioContext })
      .AudioContext;
    return C ? new C() : undefined;
  }

  /** Creates (once) the analysis and equalizer graph. */
  getAudioGraph(): WarAudioPlayerGraph | undefined {
    const host = getAudioPlayerHost(this);
    if (host.graph) return host.graph;
    if (!audioPlayerShared.shared) {
      const ctx = this.makeContext();
      if (!ctx) return undefined;
      audioPlayerShared.shared = { ctx, users: 0 };
    }
    audioPlayerShared.shared.users++;
    const ctx = audioPlayerShared.shared.ctx;
    const source = ctx.createMediaElementSource(this.media);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = this.fftSize;
    analyser.smoothingTimeConstant = this.smoothingTimeConstant;
    const filters = [60, 230, 910, 3600, 14000].map((f) => {
      const node = ctx.createBiquadFilter();
      node.type = 'peaking';
      node.frequency.value = f;
      return node;
    });
    let last: AudioNode = source;
    for (const f of filters) {
      last.connect(f);
      last = f;
    }
    last.connect(analyser);
    analyser.connect(ctx.destination);
    host.graph = { context: ctx, source, analyser, filters };
    this.applyEq();
    this.onAudioGraphReady?.(host.graph);
    return host.graph;
  }

  getAudioContext(): AudioContext | undefined {
    return this.getAudioGraph()?.context;
  }

  disconnectCustomGraph(): void {
    const host = getAudioPlayerHost(this);
    host.graph?.analyser.disconnect();
    host.graph?.analyser.connect(host.graph.context.destination);
  }

  private releaseGraph(): void {
    const host = getAudioPlayerHost(this);
    if (!host.graph) return;
    host.graph = undefined;
    if (audioPlayerShared.shared && --audioPlayerShared.shared.users <= 0) {
      void audioPlayerShared.shared.ctx.close?.();
      audioPlayerShared.shared = undefined;
    }
  }

  static sharedContextUsers(): number {
    return audioPlayerShared.shared?.users ?? 0;
  }

  private applyEq(): void {
    const host = getAudioPlayerHost(this);
    const gains =
      this.eqPreset === 'custom'
        ? this.eqBands
        : (audioPlayerEqPresets[this.eqPreset] ?? audioPlayerEqPresets.flat!);
    host.graph?.filters.forEach((f, i) => (f.gain.value = gains[i] ?? 0));
    this.send('eq-change', { preset: this.eqPreset, bands: gains });
  }

  private startFrames(): void {
    const host = getAudioPlayerHost(this);
    const view = this.ownerDocument.defaultView;
    const live =
      ['spectrum', 'oscilloscope'].includes(this.visualizer) ||
      this.showLevelMeter ||
      this.skipSilence;
    if (
      !live ||
      host.frame ||
      !view?.requestAnimationFrame ||
      this.reduced ||
      (this.pauseVisualizerOffscreen && !this.visible)
    )
      return;
    const loop = () => {
      host.frame = view.requestAnimationFrame(loop);
      this.stats2.frames++;
      this.analyse();
    };
    host.frame = view.requestAnimationFrame(loop);
  }

  private stopFrames(): void {
    const host = getAudioPlayerHost(this);
    if (host.frame)
      this.ownerDocument.defaultView?.cancelAnimationFrame(host.frame);
    host.frame = 0;
  }

  get frameRunning(): boolean {
    const host = getAudioPlayerHost(this);
    return host.frame !== 0;
  }

  private analyse(): void {
    const g = this.getAudioGraph();
    if (!g) return;
    if (this.visualizer === 'spectrum') {
      const data = new Uint8Array(g.analyser.frequencyBinCount);
      g.analyser.getByteFrequencyData(data);
      this.bars = Array.from(data, (v) => v / 255);
    } else {
      const data = new Float32Array(g.analyser.fftSize);
      g.analyser.getFloatTimeDomainData(data);
      this.bars = Array.from(data, (v) => (v + 1) / 2);
      this.setLevelSamples(data);
    }
    this.requestUpdate();
  }

  /** Updates the level meter from raw samples. */
  setLevelSamples(samples: ArrayLike<number>): void {
    const l = audioPlayerLevel(samples);
    this.levelPeakDb = l.peakDb;
    this.levelRmsDb = l.rmsDb;
    if (this.skipSilence) this.reportLevel(l.rmsDb, 0.016);
    this.requestUpdate();
  }

  get clipping(): boolean {
    return this.levelPeakDb >= this.clipThresholdDb;
  }

  /** Skips silence by speeding up while the level is below the threshold. */
  reportLevel(db: number, dt: number): void {
    const quiet = this.skipSilence && db < this.silenceThresholdDb;
    if (quiet !== this.silent) {
      this.silent = quiet;
      this.media.playbackRate = quiet
        ? Math.min(4, this.playbackRate * 3)
        : this.playbackRate;
    }
    if (quiet) this.timeSaved += dt * 2;
  }


  // ---------- peaks and metadata ----------
  get peakList(): number[] {
    return Array.isArray(this.peaks) ? this.peaks : this.peaks.left;
  }

  getPeaks(): number[] {
    return [...this.peakList];
  }

  static clearPeakCache(): void {
    peakCache.clear();
    for (const k of Object.keys(localStorage))
      if (k.startsWith('war-audio-peaks:')) localStorage.removeItem(k);
  }

  private maybePeaks(): void {
    if (
      this.peakList.length ||
      !this.autoGeneratePeaks ||
      !this.src ||
      this.visualizer === 'spectrum' ||
      this.visualizer === 'oscilloscope' ||
      this.srcObject
    )
      return;
    const cached = peakCache.get(this.src) ?? this.cachedFromStorage();
    if (cached) {
      this.peaks = cached;
      return;
    }
    void this.generatePeaks();
  }

  private cachedFromStorage(): number[] | undefined {
    if (!this.cachePeaks) return undefined;
    try {
      const raw = localStorage.getItem(`war-audio-peaks:${this.src}`);
      return raw ? (JSON.parse(raw) as number[]) : undefined;
    } catch {
      return undefined;
    }
  }

  async generatePeaks(): Promise<number[]> {
    try {
      const data = await (await fetch(this.src)).arrayBuffer();
      const decode =
        this.audioDecoder ??
        (async (d: ArrayBuffer) =>
          (await this.makeContext()!.decodeAudioData(d)).getChannelData(0));
      const peaks = audioPlayerPeaks(await decode(data), this.peakSamples);
      this.peaks = peaks;
      if (this.cachePeaks) {
        peakCache.set(this.src, peaks);
        try {
          localStorage.setItem(
            `war-audio-peaks:${this.src}`,
            JSON.stringify(peaks),
          );
        } catch {
          /* full */
        }
      }
      this.send('peaks-ready', { count: peaks.length });
      return peaks;
    } catch {
      return [];
    }
  }

  private async readMetadata(url: string): Promise<void> {
    try {
      const res = await fetch(url, { headers: { Range: 'bytes=0-65535' } });
      const meta = audioPlayerParseId3(new Uint8Array(await res.arrayBuffer()));
      this.metadata = meta;
      if (meta.title && !this.trackTitle) this.trackTitle = meta.title;
      if (meta.artist && !this.artist) this.artist = meta.artist;
      if (meta.album && !this.album) this.album = meta.album;
      this.send('metadata-loaded', meta);
    } catch {
      /* no tags */
    }
  }
}
