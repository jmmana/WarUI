import type { TemplateResult } from 'lit';
import type {
  WarAudioPlayerCue,
  WarAudioPlayerTrack,
} from '../audio-player-model.js';

/**
 * Members of WarAudioPlayer shared with its feature modules.
 */
export interface AudioPlayerInternals {
  readonly isReduced: boolean;
  readonly getVisiblePeaks: number[];
  readonly bars: number[];
  readonly levelPeakDb: number;
  readonly levelRmsDb: number;
  readonly isClipping: boolean;
  readonly chapterIndex: number;
  readonly cueIndex: number;
  readonly getActiveWord: number;
  readonly getCaption: string;
  readonly getSpeakers: string[];
  readonly getVisibleCues: WarAudioPlayerCue[];
  readonly searchQuery: string;
  readonly searchHits: number[];
  readonly queueFilter: string;
  readonly getFilteredQueue: { track: WarAudioPlayerTrack; index: number }[];
  readonly sleepRemaining: number;
  menu: string;
  getLbl(key: string): string;
  getTf(seconds: number): string;
  getBdi(text: string): TemplateResult | string;
  setQueueFilter(query: string): void;
  updateTrack(from: number, to: number): void;
  toggleFavorite(index: number): void;
  setSleepTimer(minutes: number | null): void;
  getInspect(): string[];
  requestUpdate(): void;
}
