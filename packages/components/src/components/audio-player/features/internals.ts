import type { TemplateResult } from 'lit';
import type {
  WarAudioPlayerCue,
  WarAudioPlayerTrack,
} from '../audio-player-model.js';

/**
 * Members of WarAudioPlayer shared with its feature modules.
 */
export interface AudioPlayerInternals {
  readonly reduced: boolean;
  readonly visiblePeaks: number[];
  readonly bars: number[];
  readonly levelPeakDb: number;
  readonly levelRmsDb: number;
  readonly clipping: boolean;
  readonly chapterIndex: number;
  readonly cueIndex: number;
  readonly activeWord: number;
  readonly caption: string;
  readonly speakers: string[];
  readonly visibleCues: WarAudioPlayerCue[];
  readonly searchQuery: string;
  readonly searchHits: number[];
  readonly queueFilter: string;
  readonly filteredQueue: { track: WarAudioPlayerTrack; index: number }[];
  readonly sleepRemaining: number;
  menu: string;
  lbl(key: string): string;
  tf(seconds: number): string;
  bdi(text: string): TemplateResult | string;
  setQueueFilter(query: string): void;
  moveTrack(from: number, to: number): void;
  toggleFavorite(index: number): void;
  setSleepTimer(minutes: number | null): void;
  inspect(): string[];
  requestUpdate(): void;
}
