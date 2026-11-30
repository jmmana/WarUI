import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EntryModel, tokenize } from './index.js';

describe('tokenize', () => {
  it('splits while typing and keeps the unfinished tail', () => {
    expect(tokenize('a, b, c')).toEqual({ tokens: ['a', 'b'], rest: ' c' });
    expect(tokenize('a,b', {}, true)).toEqual({ tokens: ['a', 'b'], rest: '' });
  });

  it('supports several delimiters and whitespace', () => {
    expect(tokenize('a;b c', { delimiters: [';', ' '] }, true).tokens).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('honors quotes and doubled quotes', () => {
    expect(tokenize('"a, b",c,"say ""hi"""', {}, true).tokens).toEqual([
      'a, b',
      'c',
      'say "hi"',
    ]);
    expect(tokenize('"open,x', {}).rest).toBe('"open,x');
  });

  it('can ignore quotes', () => {
    expect(tokenize('"a,b"', { quotes: false }, true).tokens).toEqual([
      '"a',
      'b"',
    ]);
  });

  it('folds full-width commas', () => {
    expect(tokenize('あ，い、う', {}, true).tokens).toEqual(['あ', 'い', 'う']);
  });

  it('does not split during IME composition', () => {
    expect(tokenize('a,b', { composing: true })).toEqual({
      tokens: [],
      rest: 'a,b',
    });
  });

  it('drops empty tokens', () => {
    expect(tokenize(',, a ,,', {}, true).tokens).toEqual(['a']);
  });
});

describe('EntryModel basics', () => {
  it('adds typed tokens and returns the rest', () => {
    const m = new EntryModel();
    const out = m.input('red, green, bl');
    expect(out.rest).toBe(' bl');
    expect(m.values).toEqual(['red', 'green']);
  });

  it('normalizes whitespace and rejects empty', () => {
    const m = new EntryModel();
    expect(m.add('  a   b  ')).toMatchObject({
      status: 'added',
      entry: { text: 'a b' },
    });
    expect(m.add('   ')).toMatchObject({ status: 'rejected', reason: 'empty' });
  });

  it('detects duplicates case-insensitively and can allow them', () => {
    const m = new EntryModel();
    m.add('Tag');
    expect(m.add('tag')).toMatchObject({ reason: 'duplicate' });
    const loose = new EntryModel({ duplicates: 'allow' });
    loose.add('x');
    expect(loose.add('x').status).toBe('added');
  });

  it('uses a custom compare rule', () => {
    const m = new EntryModel({
      compare: (a, b) =>
        a.replace(/[^a-z0-9]/gi, '') === b.replace(/[^a-z0-9]/gi, ''),
    });
    m.add('a-b');
    expect(m.add('a_b')).toMatchObject({ reason: 'duplicate' });
  });

  it('prefers an existing option over creating', () => {
    const m = new EntryModel<number>({
      findExisting: (t) =>
        t === 'one' ? { text: 'One', value: 1 } : undefined,
      create: () => 0,
    });
    expect(m.add('one')).toMatchObject({
      entry: { created: false, value: 1, text: 'One' },
    });
    expect(m.add('two')).toMatchObject({ entry: { created: true, value: 0 } });
  });

  it('enforces limits; existing options skip the created limit', () => {
    const m = new EntryModel({
      maxCreated: 1,
      maxEntries: 3,
      findExisting: (t) => (t === 'x' ? { text: 'x', value: 'x' } : undefined),
    });
    m.add('a');
    expect(m.add('b')).toMatchObject({ reason: 'limit' });
    expect(m.add('x').status).toBe('added');
    m.add('x2');
    expect(m.entries).toHaveLength(2);
  });

  it('removes, recalls the last entry and clears', () => {
    const m = new EntryModel();
    m.add('a');
    m.add('b');
    expect(m.removeLast(true)).toBe('b');
    expect(m.removeLast()).toBeUndefined();
    expect(m.entries).toHaveLength(0);
    m.add('c');
    m.clear();
    expect(m.entries).toHaveLength(0);
  });

  it('edits inline with validation and duplicate checks', () => {
    const m = new EntryModel({
      validate: (t) => (t.includes('!') ? 'no bangs' : undefined),
    });
    m.add('a');
    const b = m.add('b');
    const id = b.status === 'added' ? b.entry.id : '';
    expect(m.edit(id, 'a')).toMatchObject({ reason: 'duplicate' });
    expect(m.edit(id, 'x!')).toMatchObject({ reason: 'invalid' });
    expect(m.edit(id, 'c')).toMatchObject({ status: 'added' });
    expect(m.values).toEqual(['a', 'c']);
  });

  it('commit keys', () => {
    const m = new EntryModel({ commitKeys: ['Enter', 'Tab'] });
    expect(m.isCommitKey('Tab')).toBe(true);
    expect(m.isCommitKey('a')).toBe(false);
  });
});

describe('validation', () => {
  it('rejects invalid text with the message', () => {
    const onReject = vi.fn();
    const m = new EntryModel({
      validate: (t) => (/@/.test(t) ? undefined : 'not an email'),
      onReject,
    });
    expect(m.add('nope')).toMatchObject({
      reason: 'invalid',
      message: 'not an email',
    });
    expect(onReject).toHaveBeenCalledWith({
      text: 'nope',
      reason: 'invalid',
      message: 'not an email',
    });
  });

  it('keeps invalid entries as error entries when asked', () => {
    const m = new EntryModel({ keepInvalid: true, validate: () => 'bad' });
    m.add('x');
    expect(m.entries[0]).toMatchObject({ status: 'invalid', error: 'bad' });
    expect(m.values).toEqual([]);
  });
});

describe('paste', () => {
  it('splits commas, newlines and quotes, skipping duplicates', () => {
    const m = new EntryModel();
    m.add('a');
    const results = m.paste('a, "b, c"\nd;e\tf');
    expect(m.entries.map((e) => e.text)).toEqual(['a', 'b, c', 'd', 'e', 'f']);
    expect(results[0]).toMatchObject({ reason: 'duplicate' });
  });

  it('previews without changing the list', () => {
    const m = new EntryModel({ maxEntries: 2 });
    const preview = m.previewPaste('x,y,z,x');
    expect(preview.accepted).toEqual(['x', 'y']);
    expect(preview.rejected.map((r) => r.reason)).toEqual([
      'limit',
      'duplicate',
    ]);
    expect(m.entries).toHaveLength(0);
  });
});

describe('async creation and validation', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('is pending until created, then valid with the server value', async () => {
    const m = new EntryModel<{ id: number }>({
      create: () => ({ id: 0 }),
      createAsync: () => Promise.resolve({ id: 7 }),
    });
    const r = m.add('new');
    expect(r.status).toBe('pending');
    expect(m.values).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(0);
    expect(m.entries[0]).toMatchObject({ status: 'valid', value: { id: 7 } });
  });

  it('rolls back and reports a failed creation', async () => {
    const onReject = vi.fn();
    const m = new EntryModel({
      createAsync: () => Promise.reject(new Error('409')),
      onReject,
    });
    m.add('dup');
    await vi.advanceTimersByTimeAsync(0);
    expect(m.entries).toHaveLength(0);
    expect(onReject).toHaveBeenCalledWith({
      text: 'dup',
      reason: 'failed',
      message: '409',
    });
  });

  it('removing a pending entry cancels it', async () => {
    let signal: AbortSignal | undefined;
    const m = new EntryModel({
      createAsync: (_t, s) => {
        signal = s;
        return new Promise<string>(() => undefined);
      },
    });
    const r = m.add('x');
    await vi.advanceTimersByTimeAsync(0);
    if (r.status === 'pending') m.remove(r.entry.id);
    expect(signal?.aborted).toBe(true);
  });

  it('async validation rejects or flags entries', async () => {
    const m = new EntryModel({
      validateAsync: (t) => Promise.resolve(t === 'bad' ? 'taken' : undefined),
    });
    m.add('bad');
    m.add('good');
    await vi.advanceTimersByTimeAsync(0);
    expect(m.entries.map((e) => e.text)).toEqual(['good']);
  });

  it('debounces draft validation and ignores superseded drafts', async () => {
    const calls: string[] = [];
    const m = new EntryModel({
      validateAsync: (t) => {
        calls.push(t);
        return Promise.resolve(t === 'ab' ? 'taken' : undefined);
      },
      draftDebounceMs: 100,
    });
    const done = vi.fn();
    m.validateDraft('a', done);
    m.validateDraft('ab', done);
    await vi.advanceTimersByTimeAsync(150);
    expect(calls).toEqual(['ab']);
    expect(done).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledWith('taken');
  });

  it('announces added, removed and rejected entries', () => {
    const said: string[] = [];
    const m = new EntryModel({ onAnnounce: (s) => said.push(s) });
    const r = m.add('a');
    m.add('a');
    if (r.status === 'added') m.remove(r.entry.id);
    expect(said).toEqual(['a added', 'a: duplicate', 'a removed']);
  });
});

describe('A05 creation extras', () => {
  it('applies declarative constraints before validate', () => {
    const m = new EntryModel({
      constraints: {
        minLength: 2,
        maxLength: 4,
        pattern: /^[a-z]+$/,
        messages: { pattern: 'letters only' },
      },
      validate: () => 'never',
    });
    expect(m.add('a')).toMatchObject({
      reason: 'invalid',
      message: 'At least 2 characters',
    });
    expect(m.add('abcde')).toMatchObject({ message: 'At most 4 characters' });
    expect(m.add('ab1')).toMatchObject({ message: 'letters only' });
    expect(m.add('ab')).toMatchObject({ message: 'never' });
  });

  it('beforeCreate can cancel', () => {
    const m = new EntryModel({ beforeCreate: (t) => t !== 'no' });
    expect(m.add('no')).toMatchObject({ reason: 'canceled' });
    expect(m.add('yes').status).toBe('added');
  });

  it('commits on blur only when configured', () => {
    expect(new EntryModel().blur('a')).toEqual([]);
    const m = new EntryModel({ commitOnBlur: true });
    expect(m.blur('a, b')).toHaveLength(2);
  });

  it('summarizes a bulk paste with partial failures', () => {
    const said: string[] = [];
    const m = new EntryModel({
      validate: (t) => (t === 'bad' ? 'no' : undefined),
      onAnnounce: (s) => said.push(s),
    });
    m.add('a');
    const s = m.pasteSummary('a,b,bad,c');
    expect(s.added).toBe(2);
    expect(s.rejected.map((r) => r.reason)).toEqual(['duplicate', 'invalid']);
    expect(s.message).toBe('2 added, 2 skipped (1 duplicate, 1 invalid)');
    expect(said.at(-1)).toBe(s.message);
  });
});

describe('A05 failed creations and concurrency', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps failed creations and retries them', async () => {
    let fail = true;
    const m = new EntryModel({
      keepFailed: true,
      createAsync: () =>
        fail ? Promise.reject(new Error('503')) : Promise.resolve('ok'),
    });
    m.add('x');
    await vi.advanceTimersByTimeAsync(0);
    expect(m.entries[0]).toMatchObject({ status: 'failed', error: '503' });
    expect(m.values).toEqual(['x']);
    fail = false;
    expect(m.retry(m.entries[0]?.id ?? '')).toBe(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(m.entries[0]).toMatchObject({ status: 'valid', value: 'ok' });
    expect(m.retry('missing')).toBe(false);
  });

  it('limits concurrent creations and runs the rest in order', async () => {
    const started: string[] = [];
    const resolvers: (() => void)[] = [];
    const m = new EntryModel({
      maxConcurrent: 1,
      createAsync: (t) => {
        started.push(t);
        return new Promise<string>((r) => resolvers.push(() => r(t)));
      },
    });
    m.add('a');
    m.add('b');
    await vi.advanceTimersByTimeAsync(0);
    expect(started).toEqual(['a']);
    resolvers[0]?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(started).toEqual(['a', 'b']);
  });

  it('cancelPending aborts waiting and running creations', async () => {
    let signal: AbortSignal | undefined;
    const m = new EntryModel({
      maxConcurrent: 1,
      createAsync: (_t, s) => {
        signal = s;
        return new Promise<string>(() => undefined);
      },
    });
    m.add('a');
    m.add('b');
    await vi.advanceTimersByTimeAsync(0);
    expect(m.cancelPending()).toBe(2);
    expect(signal?.aborted).toBe(true);
    expect(m.entries).toHaveLength(0);
  });
});
