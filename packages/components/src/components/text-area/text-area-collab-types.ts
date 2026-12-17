export const DEFAULT_AUTOSAVE_MS = 1000;

export const DEFAULT_MAX_VERSIONS = 20;

export const DEFAULT_MAX_RECENT_VALUES = 10;

export const DEFAULT_LARGE_IMPORT_WARN_BYTES = 524_288;

export type WarTextAreaSaveState =
  'idle' | 'unsaved' | 'saving' | 'saved' | 'error';

export type WarTextAreaFileEncoding = 'utf-8' | 'utf-16le' | 'iso-8859-1';

export type WarTextAreaLineEnding = 'lf' | 'crlf';

export interface WarTextAreaDraftRecord {
  value: string;
  updatedAt: number;
}

export interface WarTextAreaAnnotationReply {
  id: string;
  author?: string;
  body: string;
  createdAt?: string | number;
}

export interface WarTextAreaAnnotation {
  id: string;
  start: number;
  end: number;
  quote?: string;
  author?: string;
  body: string;
  createdAt?: string | number;
  resolved?: boolean;
  replies?: readonly WarTextAreaAnnotationReply[];
}

export interface WarTextAreaAnnotationSegment {
  text: string;
  annotationIds: readonly string[];
}

export interface WarTextAreaVersion {
  id: string;
  value: string;
  label?: string;
  author?: string;
  timestamp: number;
}

export interface WarTextAreaDiffChunk {
  kind: 'equal' | 'insert' | 'delete';
  text: string;
}

export interface WarTextAreaDiffResult {
  fromValue: string;
  toValue: string;
  chunks: readonly WarTextAreaDiffChunk[];
  addedCount: number;
  removedCount: number;
  summary: string;
}

export type WarTextAreaCursorTone =
  'primary' | 'secondary' | 'accent' | 'success' | 'warning';

export interface WarTextAreaRemoteCursor {
  id: string;
  name: string;
  index: number;
  selectionEnd?: number;
  tone?: WarTextAreaCursorTone;
}

export interface WarTextAreaRemoteChange {
  id?: string;
  start: number;
  end: number;
  text: string;
  author?: string;
  value?: string;
}

export interface WarTextAreaCursorSegment {
  text: string;
  cursors: readonly WarTextAreaRemoteCursor[];
  selectedBy: readonly WarTextAreaRemoteCursor[];
}

export interface WarTextAreaResolvedMention {
  id: string;
  label: string;
  trigger: string;
  text: string;
  occurrences: readonly { start: number; end: number }[];
  renamed?: boolean;
  deleted?: boolean;
  data?: Record<string, unknown>;
}
