import { describe, expect, test } from 'vitest';
import { CHAT_SNAPSHOT_VERSION, ChatSnapshotError, restoreChat, serializeChat } from './snapshot.js';
import type { ChatMessage } from '../chat-core.js';

const all: ChatMessage[] = [
  { id: 'u1', role: 'user', status: 'complete', createdAt: 5, parts: [{ type: 'text', text: 'hi' }, { type: 'file', name: 'a.png', mime: 'image/png' }] },
  {
    id: 'a1', role: 'assistant', status: 'complete', createdAt: 6, finishReason: 'stop', followUps: ['more?'],
    parts: [
      { type: 'reasoning', text: 'think', done: true },
      { type: 'tool', id: 't', name: 'search', input: { q: 'x' }, output: { hits: [1, 2] }, state: 'done' },
      { type: 'source', url: 'https://example.org', title: 'Ex' },
      { type: 'step', id: 's', label: 'plan', status: 'done', children: [{ label: 'c', status: 'done' }] },
      { type: 'custom', kind: 'chart', data: { series: [1, 2, 3], nested: { ok: true } } },
      { type: 'text', text: 'answer' },
    ],
  },
];

describe('persistence and serialization (CHAT-A13-F10)', () => {
  test('restore(serialize()) is lossless for all built-in part types, branches and feedback', () => {
    const branches = { a1: { index: 1, versions: [all[1]!, { ...all[1]!, id: 'a1b' }] } };
    const feedback = { a1: 'up' as const };
    const snap = serializeChat(all, { branches, feedback });
    expect(snap.version).toBe(CHAT_SNAPSHOT_VERSION);
    const back = restoreChat(JSON.stringify(snap));
    expect(back.messages).toEqual(all);
    expect(back.branches).toEqual(branches);
    expect(back.feedback).toEqual(feedback);
  });

  test('streaming and pending messages are stored as stopped without touching the input', () => {
    const live: ChatMessage = { id: 's', role: 'assistant', status: 'streaming', parts: [{ type: 'text', text: 'par' }] };
    const snap = serializeChat([live, { ...live, id: 'p', status: 'pending' }]);
    expect(snap.messages.map((m) => m.status)).toEqual(['stopped', 'stopped']);
    expect(live.status).toBe('streaming');
  });

  test('File objects are excluded and represented by metadata', () => {
    const file = new File(['abc'], 'doc.txt', { type: 'text/plain' });
    const m: ChatMessage = { id: 'f', role: 'user', status: 'complete', parts: [{ type: 'text', text: 'x' }], meta: { upload: file, fn: () => 1 } };
    const snap = serializeChat([m]);
    expect(snap.messages[0]!.meta).toEqual({ upload: { name: 'doc.txt', size: 3, mime: 'text/plain', file: true } });
    expect(JSON.stringify(snap)).not.toContain('abc');
  });

  test('older snapshots are migrated', () => {
    const old = { messages: [{ id: 'o', role: 'user', status: 'complete', text: 'legacy' }] };
    const back = restoreChat(old);
    expect(back.version).toBe(CHAT_SNAPSHOT_VERSION);
    expect(back.messages[0]!.parts).toEqual([{ type: 'text', text: 'legacy' }]);
  });

  test('newer versions and invalid input are rejected with clear errors', () => {
    expect(() => restoreChat({ version: CHAT_SNAPSHOT_VERSION + 1, messages: [] })).toThrow(ChatSnapshotError);
    expect(() => restoreChat({ version: CHAT_SNAPSHOT_VERSION + 1, messages: [] })).toThrow(/Update WarUI/);
    expect(() => restoreChat('{nope')).toThrow(/not valid JSON/);
    expect(() => restoreChat('[]')).toThrow(/must be an object/);
  });
});
