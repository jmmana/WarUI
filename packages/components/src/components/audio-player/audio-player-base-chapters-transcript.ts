import { audioPlayerParseCues, type WarAudioPlayerCue, audioPlayerSearch, audioPlayerExport, audioPlayerShareUrl } from './audio-player-model.js';
import { getAudioPlayerHost } from './audio-player-host.js';
import { AudioPlayerGraphBase } from './audio-player-base-graph.js';

/** Holds the chapters, transcript, captions, share URL and media session. */
export abstract class AudioPlayerChaptersTranscriptBase extends AudioPlayerGraphBase {
  // ---------- chapters ----------
  private syncChapter(): void {
    const host = getAudioPlayerHost(this);
    const t = this.currentTime;
    let at = -1;
    this.chapters.forEach((c, i) => {
      if (
        t >= c.startTime &&
        (c.endTime === undefined ||
          t < c.endTime ||
          i === this.chapters.length - 1)
      )
        at = i;
    });
    if (at !== host.chapterIndex) {
      host.chapterIndex = at;
      this.send('chapter-change', {
        index: at,
        chapter: this.chapters[at] ?? null,
      });
      if (at >= 0) host.say(this.chapters[at]!.title);
    }
  }

  goToChapter(index: number): void {
    const c = this.chapters[index];
    if (c) {
      this.seek(c.startTime);
      this.syncChapter();
    }
  }

  nextChapter(): void {
    const host = getAudioPlayerHost(this);
    this.goToChapter(Math.min(this.chapters.length - 1, host.chapterIndex + 1));
  }

  prevChapter(): void {
    const host = getAudioPlayerHost(this);
    const c = this.chapters[host.chapterIndex];
    if (c && this.currentTime - c.startTime > 3)
      this.goToChapter(host.chapterIndex);
    else this.goToChapter(Math.max(0, host.chapterIndex - 1));
  }


  // ---------- transcript ----------
  private async fetchCues(src: string): Promise<void> {
    try {
      this.cues = audioPlayerParseCues(await (await fetch(src)).text());
    } catch (e) {
      this.fail(e);
    }
  }

  async setCaptionTrack(lang: string): Promise<void> {
    const host = getAudioPlayerHost(this);
    const t = this.tracks.find((x) => x.srclang === lang);
    if (!t || host.loadedLang === lang) return;
    host.loadedLang = lang;
    this.activeTrackLang = lang;
    await this.fetchCues(t.src);
    this.send('track-change', { srclang: lang });
  }

  get speakers(): string[] {
    return [
      ...new Set(this.cues.map((c) => c.speaker).filter(Boolean) as string[]),
    ];
  }

  setSpeakerFilter(name: string): void {
    this.speakerFilter = name;
    this.send('speaker-filter', { speaker: name });
  }

  get visibleCues(): WarAudioPlayerCue[] {
    return this.speakerFilter
      ? this.cues.filter((c) => c.speaker === this.speakerFilter)
      : this.cues;
  }

  searchTranscript(query: string): number[] {
    this.searchQuery = query;
    this.searchHits = audioPlayerSearch(
      this.cues,
      query,
      (c) => c.text,
      this.accentInsensitiveSearch,
    );
    this.requestUpdate();
    return this.searchHits;
  }

  jumpToHit(n = 0): void {
    const hit = this.cues[this.searchHits[n] ?? -1];
    if (hit) this.seek(hit.start);
  }

  exportTranscript(format: 'txt' | 'vtt' | 'srt' | 'json' = 'txt'): string {
    return audioPlayerExport(this.cues, format);
  }

  async copyTranscript(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(this.exportTranscript('txt'));
      return true;
    } catch {
      return false;
    }
  }

  get activeWord(): number {
    const host = getAudioPlayerHost(this);
    const c = this.cues[host.cueIndex];
    return c?.words
      ? c.words.findIndex(
          (w) => this.currentTime >= w.start && this.currentTime < w.end,
        )
      : -1;
  }

  get caption(): string {
    const host = getAudioPlayerHost(this);
    return this.showCaptions ? (this.cues[host.cueIndex]?.text ?? '') : '';
  }

  toggleAudioDescription(): void {
    const host = getAudioPlayerHost(this);
    host.adResume = this.currentTime;
    this.audioDescriptionActive = !this.audioDescriptionActive;
    this.send('ad-change', { active: this.audioDescriptionActive });
    host.say(this.lbl('ad'));
  }

  addBookmark(time = this.currentTime, label = ''): void {
    this.bookmarks = [...this.bookmarks, { time, label }];
    this.send('bookmark-add', { time, label });
  }

  getShareUrl(time = this.currentTime): string {
    return audioPlayerShareUrl(
      this.ownerDocument.defaultView?.location.href ?? 'https://example.test/',
      this.syncUrlParam || 't',
      time,
    );
  }

  private syncUrl(): void {
    if (!this.syncUrlParam) return;
    const v = new URL(
      this.ownerDocument.defaultView?.location.href ?? 'https://example.test/',
    ).searchParams.get(this.syncUrlParam);
    if (v && Number(v) >= 0) {
      this.currentTime = Number(v);
      this.media.currentTime = Number(v);
    }
  }

  private mediaSession(): void {
    const host = getAudioPlayerHost(this);
    const ms = (navigator as Navigator & { mediaSession?: MediaSession })
      .mediaSession;
    if (!this.enableMediaSession || !ms) return;
    const M = (
      globalThis as { MediaMetadata?: new (i: object) => MediaMetadata }
    ).MediaMetadata;
    if (M)
      ms.metadata = new M({
        title: this.trackTitle,
        artist: this.artist,
        album: this.album,
        artwork: this.artwork ? [{ src: this.artwork }] : [],
      });
    ms.playbackState = this.playing ? 'playing' : 'paused';
    const set = (a: MediaSessionAction, fn: () => void) => {
      try {
        ms.setActionHandler(a, fn);
      } catch {
        /* unsupported */
      }
    };
    set('play', () => void this.play());
    set('pause', () => this.pause());
    set('seekbackward', () => this.skipBackward());
    set('seekforward', () => this.skipForward());
    set('previoustrack', () => host.previousTrack());
    set('nexttrack', () => host.nextTrack());
  }
}
