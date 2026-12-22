/** Waveform peaks and ID3 tags read from the file; downloads on first use. */
import { getAudioPlayerParseId3, getAudioPlayerPeaks } from './audio-player-file-data.js';
import { peakCache } from './audio-player-constants.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Executes generatePeaks for WarAudioPlayer. */
export async function getGeneratePeaks(host: AudioPlayerHost): Promise<number[]> {
  try {
    const data = await (await fetch(host.src)).arrayBuffer();
    const decode =
      host.audioDecoder ??
      (async (d: ArrayBuffer) =>
        (await host.makeContext()!.decodeAudioData(d)).getChannelData(0));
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
