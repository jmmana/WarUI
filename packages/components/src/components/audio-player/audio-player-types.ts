export type Spec = Record<
  string,
  { type?: unknown; attribute?: string | false; reflect?: boolean }
>;

export interface WarAudioPlayerSource {
  src: string;
  type?: string;
}

export interface WarAudioPlayerTextTrack {
  srclang: string;
  label?: string;
  src: string;
}

export interface WarAudioPlayerAnnotation {
  id: string;
  time: number;
  label: string;
  author?: string;
  avatar?: string;
  color?: string;
}

export interface WarAudioPlayerBookmark {
  time: number;
  label?: string;
}

export interface WarAudioPlayerGraph {
  context: AudioContext;
  source: MediaElementAudioSourceNode;
  analyser: AnalyserNode;
  filters: BiquadFilterNode[];
}
