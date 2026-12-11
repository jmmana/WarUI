import { normalizeMessage, type ChatMessage } from '../chat-core.js';
import type { ChatBranchSet, ChatFeedbackValue } from './core.js';

/** Persistence and serialization hooks (CHAT-A13-F10). The component persists nothing by itself. */
export const CHAT_SNAPSHOT_VERSION = 1;

export interface ChatSnapshot {
  version: number;
  messages: ChatMessage[];
  /** Alternatives per message id (regenerate and edit branches). */
  branches?: Record<string, ChatBranchSet<ChatMessage>>;
  /** Thumbs per message id. */
  feedback?: Record<string, ChatFeedbackValue>;
}

export class ChatSnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ChatSnapshotError';
  }
}

const isFile = (value: unknown): value is { name: string; size: number; type: string } =>
  typeof File !== 'undefined' && value instanceof File;

/** JSON-safe clone: File objects become metadata, functions and undefined are dropped. */
function plain(value: unknown): unknown {
  if (isFile(value)) return { name: value.name, size: value.size, mime: value.type, file: true };
  if (Array.isArray(value)) return value.map((v) => plain(v) ?? null);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const p = plain(v);
      if (p !== undefined && typeof v !== 'function') out[k] = p;
    }
    return out;
  }
  return typeof value === 'function' || typeof value === 'symbol' ? undefined : value;
}

const settle = (m: ChatMessage): ChatMessage => {
  const copy = plain(m) as ChatMessage;
  // A message that was mid-stream cannot be resumed: it is saved as stopped.
  return copy.status === 'pending' || copy.status === 'streaming' ? { ...copy, status: 'stopped' } : copy;
};

/** Builds a versioned snapshot; streaming messages are stored as `stopped`, files as metadata. */
export function serializeChat(
  messages: readonly ChatMessage[],
  extra: { branches?: Record<string, ChatBranchSet<ChatMessage>>; feedback?: Record<string, ChatFeedbackValue> } = {},
): ChatSnapshot {
  const snapshot: ChatSnapshot = { version: CHAT_SNAPSHOT_VERSION, messages: messages.map(settle) };
  if (extra.branches)
    snapshot.branches = Object.fromEntries(
      Object.entries(extra.branches).map(([id, set]) => [id, { index: set.index, versions: set.versions.map(settle) }]),
    );
  if (extra.feedback) snapshot.feedback = { ...extra.feedback };
  return JSON.parse(JSON.stringify(snapshot)) as ChatSnapshot;
}

/** Snapshot version 0 stored a flat `text` per message and no parts. */
function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  let data = raw;
  let version = typeof data['version'] === 'number' ? data['version'] : 0;
  if (version < 1) {
    const list = Array.isArray(data['messages']) ? (data['messages'] as Record<string, unknown>[]) : [];
    data = {
      ...data,
      messages: list.map((m) =>
        'parts' in m || typeof m['text'] !== 'string'
          ? m
          : { ...m, parts: [{ type: 'text', text: m['text'] }], text: undefined },
      ),
    };
    version = 1;
  }
  return { ...data, version };
}

/**
 * Restores a snapshot (object or JSON string), migrating older versions. A snapshot from a newer
 * version is rejected with a clear error.
 */
export function restoreChat(input: string | ChatSnapshot | Record<string, unknown>): ChatSnapshot {
  let raw: unknown = input;
  if (typeof input === 'string') {
    try {
      raw = JSON.parse(input);
    } catch {
      throw new ChatSnapshotError('The snapshot is not valid JSON.');
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw))
    throw new ChatSnapshotError('The snapshot must be an object.');
  const version = (raw as { version?: unknown }).version;
  if (typeof version === 'number' && version > CHAT_SNAPSHOT_VERSION)
    throw new ChatSnapshotError(
      `The snapshot has version ${version}, this build reads up to ${CHAT_SNAPSHOT_VERSION}. Update WarUI to open it.`,
    );
  const data = migrate(raw as Record<string, unknown>);
  const norm = (m: unknown): ChatMessage | null => normalizeMessage(m);
  const messages = (Array.isArray(data['messages']) ? data['messages'] : []).map(norm).filter((m): m is ChatMessage => !!m);
  const out: ChatSnapshot = { version: CHAT_SNAPSHOT_VERSION, messages };
  const branches = data['branches'] as ChatSnapshot['branches'];
  if (branches && typeof branches === 'object')
    out.branches = Object.fromEntries(
      Object.entries(branches).map(([id, set]) => [
        id,
        { index: set.index, versions: set.versions.map(norm).filter((m): m is ChatMessage => !!m) },
      ]),
    );
  const feedback = data['feedback'];
  if (feedback && typeof feedback === 'object') out.feedback = { ...(feedback as Record<string, ChatFeedbackValue>) };
  return out;
}
