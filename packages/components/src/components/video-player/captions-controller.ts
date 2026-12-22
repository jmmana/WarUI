/** Keeps the `<track>` elements, the chosen language and the chapters. */
import type { ReactiveController } from 'lit';
import { getChapterAt } from './video-player-chapters.js';
import type { VideoPlayerBase } from './video-player-base.js';
import type { WarVideoChapter } from './video-player-types.js';

const isCaptionKind = (kind: string): boolean =>
  kind === 'captions' || kind === 'subtitles';

export class CaptionsController implements ReactiveController {
  #video: HTMLVideoElement | null = null;
  #key = '';
  #language: string | null = null;
  #lastLanguage = '';
  #chapter: WarVideoChapter | null = null;
  #abort = new AbortController();

  constructor(readonly host: VideoPlayerBase) {}

  hostUpdated(): void {
    const video = this.host.media;
    if (!video) return;
    if (video !== this.#video) this.#loadListeners(video);
    this.#syncElements(video);
    if (this.host.captionLanguage !== this.#language) this.#applyModes();
    this.#syncChapter(video);
  }

  hostDisconnected(): void {
    this.#abort.abort();
    this.#video = null;
  }

  hostConnected(): void {
    this.host.requestUpdate();
  }

  /** Shows the captions of a language for the viewer and says so. */
  setLanguage(language: string): void {
    const { host } = this;
    if (host.captionLanguage === language) return;
    if (host.captionLanguage) this.#lastLanguage = host.captionLanguage;
    host.captionLanguage = language;
    const label = host.captionChoices.find(
      (choice) => choice.language === language,
    )?.label;
    host.emitAnnouncement(
      language
        ? host.getText('videoCaptionsOn', { language: label ?? language })
        : host.getText('videoCaptionsOff'),
    );
    host.emitPlayerEvent('caption-change', { language });
  }

  /** Turns the captions off or back on. */
  toggleLanguage(): void {
    const first = this.host.captionChoices[0]?.language ?? '';
    this.setLanguage(
      this.host.captionLanguage ? '' : this.#lastLanguage || first,
    );
  }

  /** Listens to the track list and to picture-in-picture, which needs native cues. */
  #loadListeners(video: HTMLVideoElement): void {
    this.#video = video;
    this.#abort = new AbortController();
    const { signal } = this.#abort;
    const handleTracks = () => this.#applyModes();
    video.textTracks?.addEventListener?.('addtrack', handleTracks, { signal });
    for (const type of ['enterpictureinpicture', 'leavepictureinpicture'])
      video.addEventListener(type, handleTracks, { signal });
  }

  /** Rebuilds the `<track>` elements when the list (or the hold) changes. */
  #syncElements(video: HTMLVideoElement): void {
    const { host } = this;
    const isHeld = host.preload === 'none' && !host.isRequested;
    const key = JSON.stringify([host.tracks, isHeld]);
    if (key === this.#key) return;
    this.#key = key;
    for (const old of video.querySelectorAll('track')) old.remove();
    if (!isHeld)
      for (const track of host.tracks ?? []) {
        const element = video.ownerDocument.createElement('track');
        element.kind = track.kind ?? 'subtitles';
        element.label = track.label ?? track.srclang ?? '';
        if (track.srclang) element.srclang = track.srclang;
        element.addEventListener('load', () => this.#syncTextChapters());
        element.src = track.src;
        video.append(element);
      }
    this.#syncChoices(video);
    const preset = host.tracks?.find(
      (track) => track.default && isCaptionKind(track.kind ?? 'subtitles'),
    );
    if (!host.captionLanguage && this.#language === null && preset)
      host.captionLanguage = preset.srclang ?? preset.label ?? '';
    this.#applyModes();
  }

  /** Lists the caption languages: the declared ones plus those of the stream. */
  #syncChoices(video: HTMLVideoElement): void {
    const choices = new Map<string, string>();
    const declared = (this.host.tracks ?? []).map((track) => ({
      kind: track.kind ?? 'subtitles',
      language: track.srclang ?? '',
      label: track.label ?? '',
    }));
    for (const track of [...declared, ...Array.from(video.textTracks ?? [])]) {
      const language = track.language || track.label;
      if (isCaptionKind(track.kind) && language && !choices.has(language))
        choices.set(language, track.label || language);
    }
    const next = [...choices].map(([language, label]) => ({ language, label }));
    if (JSON.stringify(next) !== JSON.stringify(this.host.captionChoices))
      this.host.captionChoices = next;
  }

  /** Turns on the chosen caption track and the chapters track. */
  #applyModes(): void {
    const video = this.#video;
    if (!video) return;
    this.#syncChoices(video);
    const wanted = this.host.captionLanguage;
    this.#language = wanted;
    const root = this.host.shadowRoot as { pictureInPictureElement?: Element };
    const isNative = root.pictureInPictureElement === video;
    let shown: TextTrack | undefined;
    for (const track of Array.from(video.textTracks ?? [])) {
      if (track.kind === 'chapters') track.mode = 'hidden';
      else if (isCaptionKind(track.kind)) {
        const isWanted =
          !shown && !!wanted && (track.language || track.label) === wanted;
        if (isWanted) shown = track;
        track.mode = !isWanted ? 'disabled' : isNative ? 'showing' : 'hidden';
      }
      track.oncuechange = () => this.#syncCaptionText();
    }
    this.#syncCaptionText();
  }

  /** Shows the text of the active cues, unless the browser draws them. */
  #syncCaptionText(): void {
    const lines: string[] = [];
    for (const track of Array.from(this.#video?.textTracks ?? [])) {
      if (!isCaptionKind(track.kind) || track.mode !== 'hidden') continue;
      for (const cue of Array.from(track.activeCues ?? []) as VTTCue[])
        lines.push(cue.getCueAsHTML?.().textContent ?? cue.text);
    }
    this.host.captionText = lines.join('\n');
  }

  /** Reads the cues of the chapters track. */
  #syncTextChapters(): void {
    const track = Array.from(this.#video?.textTracks ?? []).find(
      (item) => item.kind === 'chapters',
    );
    const cues = Array.from(track?.cues ?? []) as VTTCue[];
    this.host.textChapters = cues.map((cue) => ({
      title: cue.text,
      startTime: cue.startTime,
      endTime: cue.endTime,
    }));
  }

  /** Tells the page when playback enters another chapter. */
  #syncChapter(video: HTMLVideoElement): void {
    const chapter = getChapterAt(this.host, video.currentTime);
    if (chapter?.startTime === this.#chapter?.startTime) return;
    this.#chapter = chapter;
    this.host.emitPlayerEvent('chapter-change', { chapter });
  }
}
