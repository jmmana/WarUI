import { getAudioPlayerClamp, audioPlayerEqPresets, getAudioPlayerLevel, getAudioPlayerParseId3, getAudioPlayerPeaks } from './audio-player-model.js';
import { peakCache } from './audio-player-constants.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Executes makeContext for WarAudioPlayer. */
export function createContext(host: AudioPlayerHost): AudioContext | undefined {
  if (host.audioContextFactory) return host.audioContextFactory();
  const C = (globalThis as { AudioContext?: new () => AudioContext })
    .AudioContext;
  return C ? new C() : undefined;
}

/** Executes getAudioContext for WarAudioPlayer. */
export function getAudioContext(host: AudioPlayerHost): AudioContext | undefined {
  return host.getAudioGraph()?.context;
}

/** Executes disconnectCustomGraph for WarAudioPlayer. */
export function applyCustomGraph(host: AudioPlayerHost): void {
  host.graph?.analyser.disconnect();
  host.graph?.analyser.connect(host.graph.context.destination);
}

/** Executes applyEq for WarAudioPlayer. */
export function applyEq(host: AudioPlayerHost): void {
  const gains =
    host.eqPreset === 'custom'
      ? host.eqBands
      : (audioPlayerEqPresets[host.eqPreset] ?? audioPlayerEqPresets.flat!);
  host.graph?.filters.forEach((f, i) => (f.gain.value = gains[i] ?? 0));
  host.send('eq-change', { preset: host.eqPreset, bands: gains });
}

/** Executes startFrames for WarAudioPlayer. */
export function applyFrames(host: AudioPlayerHost): void {
  const view = host.ownerDocument.defaultView;
  const live =
    ['spectrum', 'oscilloscope'].includes(host.visualizer) ||
    host.showLevelMeter ||
    host.skipSilence;
  if (
    !live ||
    host.frame ||
    !view?.requestAnimationFrame ||
    host.reduced ||
    (host.pauseVisualizerOffscreen && !host.visible)
  )
    return;
  const loop = () => {
    host.frame = view.requestAnimationFrame(loop);
    host.stats2.frames++;
    host.applyAnalyse();
  };
  host.frame = view.requestAnimationFrame(loop);
}

/** Executes stopFrames for WarAudioPlayer. */
export function updateFrames(host: AudioPlayerHost): void {
  if (host.frame)
    host.ownerDocument.defaultView?.cancelAnimationFrame(host.frame);
  host.frame = 0;
}

/** Computes frameRunning for WarAudioPlayer. */
export function isFrameRunning(host: AudioPlayerHost): boolean {
  return host.frame !== 0;
}

/** Executes analyse for WarAudioPlayer. */
export function applyAnalyse(host: AudioPlayerHost): void {
  const g = host.getAudioGraph();
  if (!g) return;
  if (host.visualizer === 'spectrum') {
    const data = new Uint8Array(g.analyser.frequencyBinCount);
    g.analyser.getByteFrequencyData(data);
    host.bars = Array.from(data, (v) => v / 255);
  } else {
    const data = new Float32Array(g.analyser.fftSize);
    g.analyser.getFloatTimeDomainData(data);
    host.bars = Array.from(data, (v) => (v + 1) / 2);
    host.setLevelSamples(data);
  }
  host.requestUpdate();
}

/** Executes setLevelSamples for WarAudioPlayer. */
export function setLevelSamples(host: AudioPlayerHost, samples: ArrayLike<number>): void {
  const l = getAudioPlayerLevel(samples);
  host.levelPeakDb = l.peakDb;
  host.levelRmsDb = l.rmsDb;
  if (host.skipSilence) host.reportLevel(l.rmsDb, 0.016);
  host.requestUpdate();
}

/** Computes clipping for WarAudioPlayer. */
export function isClipping(host: AudioPlayerHost): boolean {
  return host.levelPeakDb >= host.clipThresholdDb;
}

/** Executes reportLevel for WarAudioPlayer. */
export function applyReportLevel(host: AudioPlayerHost, db: number, dt: number): void {
  const quiet = host.skipSilence && db < host.silenceThresholdDb;
  if (quiet !== host.silent) {
    host.silent = quiet;
    host.media.playbackRate = quiet
      ? Math.min(4, host.playbackRate * 3)
      : host.playbackRate;
  }
  if (quiet) host.timeSaved += dt * 2;
}

/** Computes peakList for WarAudioPlayer. */
export function getPeakList(host: AudioPlayerHost): number[] {
  return Array.isArray(host.peaks) ? host.peaks : host.peaks.left;
}

/** Executes getPeaks for WarAudioPlayer. */
export function getPeaks(host: AudioPlayerHost): number[] {
  return [...host.peakList];
}

/** Executes maybePeaks for WarAudioPlayer. */
export function applyMaybePeaks(host: AudioPlayerHost): void {
  if (
    host.peakList.length ||
    !host.autoGeneratePeaks ||
    !host.src ||
    host.visualizer === 'spectrum' ||
    host.visualizer === 'oscilloscope' ||
    host.srcObject
  )
    return;
  const cached = peakCache.get(host.src) ?? host.getCachedFromStorage();
  if (cached) {
    host.peaks = cached;
    return;
  }
  void host.generatePeaks();
}

/** Executes cachedFromStorage for WarAudioPlayer. */
export function getCachedFromStorage(host: AudioPlayerHost): number[] | undefined {
  if (!host.cachePeaks) return undefined;
  try {
    const raw = localStorage.getItem(`war-audio-peaks:${host.src}`);
    return raw ? (JSON.parse(raw) as number[]) : undefined;
  } catch {
    return undefined;
  }
}

/** Executes generatePeaks for WarAudioPlayer. */
export async function getGeneratePeaks(host: AudioPlayerHost): Promise<number[]> {
  try {
    const data = await (await fetch(host.src)).arrayBuffer();
    const decode =
      host.audioDecoder ??
      (async (d: ArrayBuffer) =>
        (await host.createContext()!.decodeAudioData(d)).getChannelData(0));
    const peaks = getAudioPlayerPeaks(await decode(data), host.peakSamples);
    host.peaks = peaks;
    if (host.cachePeaks) {
      peakCache.set(host.src, peaks);
      try {
        localStorage.setItem(
          `war-audio-peaks:${host.src}`,
          JSON.stringify(peaks),
        );
      } catch {
        /* full */
      }
    }
    host.send('peaks-ready', { count: peaks.length });
    return peaks;
  } catch {
    return [];
  }
}

/** Executes readMetadata for WarAudioPlayer. */
export async function getMetadata(host: AudioPlayerHost, url: string): Promise<void> {
  try {
    const res = await fetch(url, { headers: { Range: 'bytes=0-65535' } });
    const meta = getAudioPlayerParseId3(new Uint8Array(await res.arrayBuffer()));
    host.metadata = meta;
    if (meta.title && !host.trackTitle) host.trackTitle = meta.title;
    if (meta.artist && !host.artist) host.artist = meta.artist;
    if (meta.album && !host.album) host.album = meta.album;
    host.send('metadata-loaded', meta);
  } catch {
    /* no tags */
  }
}

/** Executes setZoom for WarAudioPlayer. */
export function setZoom(host: AudioPlayerHost, level: number): void {
  host.zoomLevel = getAudioPlayerClamp(level, 1, 8);
}

/** Computes visiblePeaks for WarAudioPlayer. */
export function getVisiblePeaks(host: AudioPlayerHost): number[] {
  const all = host.peakList;
  if (host.zoomLevel <= 1 || !all.length) return all;
  const size = Math.ceil(all.length / host.zoomLevel);
  const centre =
    host.duration > 0 && host.autoScrollZoom
      ? Math.floor((host.currentTime / host.duration) * all.length)
      : 0;
  const from = getAudioPlayerClamp(centre - (size >> 1), 0, all.length - size);
  return all.slice(from, from + size);
}
