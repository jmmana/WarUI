import { getAudioPlayerExport, getAudioPlayerSearch, type WarAudioPlayerCue } from './audio-player-model.js';
import type { AudioPlayerHost } from './audio-player-host.js';

/** Computes currentChapter for WarAudioPlayer. */
export function getCurrentChapter(host: AudioPlayerHost): number {
  return host.chapterIndex;
}

/** Computes activeCue for WarAudioPlayer. */
export function getActiveCue(host: AudioPlayerHost): number {
  return host.cueIndex;
}

/** Executes syncChapter for WarAudioPlayer. */
export function syncChapter(host: AudioPlayerHost): void {
  const t = host.currentTime;
  let at = -1;
  host.chapters.forEach((c, i) => {
    if (
      t >= c.startTime &&
      (c.endTime === undefined ||
        t < c.endTime ||
        i === host.chapters.length - 1)
    )
      at = i;
  });
  if (at !== host.chapterIndex) {
    host.chapterIndex = at;
    host.send('chapter-change', {
      index: at,
      chapter: host.chapters[at] ?? null,
    });
    if (at >= 0) host.say(host.chapters[at]!.title);
  }
}

/** Executes goToChapter for WarAudioPlayer. */
export function applyGoToChapter(host: AudioPlayerHost, index: number): void {
  const c = host.chapters[index];
  if (c) {
    host.seek(c.startTime);
    host.syncChapter();
  }
}

/** Executes nextChapter for WarAudioPlayer. */
export function applyNextChapter(host: AudioPlayerHost): void {
  host.goToChapter(Math.min(host.chapters.length - 1, host.chapterIndex + 1));
}

/** Executes prevChapter for WarAudioPlayer. */
export function applyPrevChapter(host: AudioPlayerHost): void {
  const c = host.chapters[host.chapterIndex];
  if (c && host.currentTime - c.startTime > 3)
    host.goToChapter(host.chapterIndex);
  else host.goToChapter(Math.max(0, host.chapterIndex - 1));
}

/** Executes fetchCues for WarAudioPlayer. */
export async function loadCues(host: AudioPlayerHost, src: string): Promise<void> {
  try {
    const [response, { parseAudioPlayerCues }] = await Promise.all([
      fetch(src),
      import('./audio-player-cue-parsing.js'),
    ]);
    host.cues = parseAudioPlayerCues(await response.text());
  } catch (e) {
    host.fail(e);
  }
}

/** Executes setCaptionTrack for WarAudioPlayer. */
export async function setCaptionTrack(host: AudioPlayerHost, lang: string): Promise<void> {
  const t = host.tracks.find((x) => x.srclang === lang);
  if (!t || host.loadedLang === lang) return;
  host.loadedLang = lang;
  host.activeTrackLang = lang;
  await host.fetchCues(t.src);
  host.send('track-change', { srclang: lang });
}

/** Computes speakers for WarAudioPlayer. */
export function getSpeakers(host: AudioPlayerHost): string[] {
  return [
    ...new Set(host.cues.map((c) => c.speaker).filter(Boolean) as string[]),
  ];
}

/** Executes setSpeakerFilter for WarAudioPlayer. */
export function setSpeakerFilter(host: AudioPlayerHost, name: string): void {
  host.speakerFilter = name;
  host.send('speaker-filter', { speaker: name });
}

/** Computes visibleCues for WarAudioPlayer. */
export function getVisibleCues(host: AudioPlayerHost): WarAudioPlayerCue[] {
  return host.speakerFilter
    ? host.cues.filter((c) => c.speaker === host.speakerFilter)
    : host.cues;
}

/** Executes searchTranscript for WarAudioPlayer. */
export function getSearchTranscript(host: AudioPlayerHost, query: string): number[] {
  host.searchQuery = query;
  host.searchHits = getAudioPlayerSearch(
    host.cues,
    query,
    (c) => c.text,
    host.accentInsensitiveSearch,
  );
  host.requestUpdate();
  return host.searchHits;
}

/** Executes jumpToHit for WarAudioPlayer. */
export function applyJumpToHit(host: AudioPlayerHost, n = 0): void {
  const hit = host.cues[host.searchHits[n] ?? -1];
  if (hit) host.seek(hit.start);
}

/** Executes exportTranscript for WarAudioPlayer. */
export function createTranscript(host: AudioPlayerHost, format: 'txt' | 'vtt' | 'srt' | 'json' = 'txt'): string {
  return getAudioPlayerExport(host.cues, format);
}

/** Executes copyTranscript for WarAudioPlayer. */
export async function applyTranscript(host: AudioPlayerHost): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(host.exportTranscript('txt'));
    return true;
  } catch {
    return false;
  }
}

/** Computes activeWord for WarAudioPlayer. */
export function getActiveWord(host: AudioPlayerHost): number {
  const c = host.cues[host.cueIndex];
  return c?.words
    ? c.words.findIndex(
        (w) => host.currentTime >= w.start && host.currentTime < w.end,
      )
    : -1;
}

/** Computes caption for WarAudioPlayer. */
export function getCaption(host: AudioPlayerHost): string {
  return host.showCaptions ? (host.cues[host.cueIndex]?.text ?? '') : '';
}

/** Executes toggleAudioDescription for WarAudioPlayer. */
export function toggleAudioDescription(host: AudioPlayerHost): void {
  host.adResume = host.currentTime;
  host.audioDescriptionActive = !host.audioDescriptionActive;
  host.send('ad-change', { active: host.audioDescriptionActive });
  host.say(host.lbl('ad'));
}
