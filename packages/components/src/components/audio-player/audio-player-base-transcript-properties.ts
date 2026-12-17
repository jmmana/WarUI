import type { WarAudioPlayerChapter, WarAudioPlayerCue } from './audio-player-model.js';
import { props } from './audio-player-shared.js';
import type { WarAudioPlayerTextTrack } from './audio-player-types.js';
import type { WarAudioPlayerBookmark } from './audio-player-types.js';
import { AudioPlayerWaveformPropertiesBase } from './audio-player-base-waveform-properties.js';

/** Declares the chapter, transcript, caption and bookmark properties. */
export abstract class AudioPlayerTranscriptPropertiesBase extends AudioPlayerWaveformPropertiesBase {
  static override properties = {
    ...AudioPlayerWaveformPropertiesBase.properties,
    ...props(`chapters:O showChapterTicks:B showChapterList:B transcriptSrc cues:O showTranscript:B
      autoScrollTranscript:B searchableTranscript:B showCaptions:B wordHighlight:B tracks:O
      activeTrackLang showSpeakers:B speakerFilter syncUrlParam bookmarks:O
      showTranscriptExport:B audioDescriptionSrc audioDescriptionActive:B`),
  };

  declare chapters: WarAudioPlayerChapter[];

  declare showChapterTicks: boolean;

  declare showChapterList: boolean;

  declare transcriptSrc: string;

  declare cues: WarAudioPlayerCue[];

  declare showTranscript: boolean;

  declare autoScrollTranscript: boolean;

  declare searchableTranscript: boolean;

  declare showCaptions: boolean;

  declare wordHighlight: boolean;

  declare tracks: WarAudioPlayerTextTrack[];

  declare activeTrackLang: string;

  declare showSpeakers: boolean;

  declare speakerFilter: string;

  declare syncUrlParam: string;

  declare bookmarks: WarAudioPlayerBookmark[];

  declare showTranscriptExport: boolean;

  declare audioDescriptionSrc: string;

  declare audioDescriptionActive: boolean;

  constructor() {
    super();
    const defaults: Record<string, unknown> = {
      chapters: [],
      showChapterTicks: true,
      showChapterList: false,
      transcriptSrc: '',
      cues: [],
      showTranscript: false,
      autoScrollTranscript: true,
      searchableTranscript: true,
      showCaptions: false,
      wordHighlight: true,
      tracks: [],
      activeTrackLang: '',
      showSpeakers: true,
      speakerFilter: '',
      syncUrlParam: '',
      bookmarks: [],
      showTranscriptExport: false,
      audioDescriptionSrc: '',
      audioDescriptionActive: false,
    };
    Object.assign(this, defaults);
  }

}
