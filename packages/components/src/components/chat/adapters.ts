/**
 * Optional wire-format adapters (CHAT-A03-F09). Pure functions from a `Response` or a stream to
 * `AsyncIterable<ChatChunk>`. They never perform a request and hold no keys: the host fetches.
 * Not part of the main barrel, so importing `<war-chat>` never pulls them in.
 */
import type { ChatChunk } from './chat-core.js';

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

type Source =
  | Response
  | ReadableStream<Uint8Array | string>
  | AsyncIterable<Uint8Array | string>;

async function* lines(source: Source): AsyncGenerator<string> {
  const stream: AsyncIterable<Uint8Array | string> =
    typeof Response !== 'undefined' && source instanceof Response
      ? source.body
        ? streamOf(source.body)
        : (async function* () {})()
      : typeof (source as ReadableStream).getReader === 'function'
        ? streamOf(source as ReadableStream<Uint8Array | string>)
        : (source as AsyncIterable<Uint8Array | string>);
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const part of stream) {
    buffer +=
      typeof part === 'string' ? part : decoder.decode(part, { stream: true });
    const split = buffer.split(/\r\n|\n|\r/);
    buffer = split.pop() ?? '';
    for (const line of split) yield line;
  }
  buffer += decoder.decode();
  if (buffer) yield buffer;
}

async function* streamOf<T>(body: ReadableStream<T>): AsyncGenerator<T> {
  const reader = body.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    reader.releaseLock();
  }
}

export interface SseEvent {
  event: string;
  data: string;
}

/** Parses a Server-Sent Events stream into `{event, data}` records. */
export async function* fromSSE(source: Source): AsyncGenerator<SseEvent> {
  let event = 'message';
  let data: string[] = [];
  for await (const line of lines(source)) {
    if (line === '') {
      if (data.length) yield { event, data: data.join('\n') };
      event = 'message';
      data = [];
    } else if (line.startsWith(':')) continue;
    else {
      const i = line.indexOf(':');
      const field = i < 0 ? line : line.slice(0, i);
      const value = i < 0 ? '' : line.slice(i + 1).replace(/^ /, '');
      if (field === 'event') event = value;
      else if (field === 'data') data.push(value);
    }
  }
  if (data.length) yield { event, data: data.join('\n') };
}

const bad = (message: string): ChatChunk => ({ type: 'error', message });

function parse(
  text: string,
): { ok: true; value: Record<string, unknown> } | { ok: false } {
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object'
      ? { ok: true, value: value as Record<string, unknown> }
      : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** OpenAI-compatible chat completion chunks (`choices[0].delta.content`, `[DONE]`). */
export async function* fromOpenAIStream(
  source: Source,
): AsyncGenerator<ChatChunk> {
  for await (const { data } of fromSSE(source)) {
    if (data.trim() === '[DONE]') {
      yield { type: 'finish' };
      return;
    }
    const parsed = parse(data);
    if (!parsed.ok) {
      yield bad('Malformed stream line');
      continue;
    }
    const choice = (
      parsed.value.choices as
        | { delta?: Record<string, unknown>; finish_reason?: string }[]
        | undefined
    )?.[0];
    const delta = choice?.delta;
    if (typeof delta?.reasoning_content === 'string')
      yield { type: 'reasoning-delta', text: delta.reasoning_content };
    if (typeof delta?.content === 'string' && delta.content)
      yield { type: 'text-delta', text: delta.content };
    if (choice?.finish_reason) yield { type: 'finish' };
  }
}

/** Anthropic Messages streaming events (`content_block_delta`, `message_stop`, `error`). */
export async function* fromAnthropicStream(
  source: Source,
): AsyncGenerator<ChatChunk> {
  for await (const { data } of fromSSE(source)) {
    const parsed = parse(data);
    if (!parsed.ok) {
      yield bad('Malformed stream line');
      continue;
    }
    const v = parsed.value;
    if (v.type === 'content_block_delta') {
      const d = v.delta as
        { type?: string; text?: string; thinking?: string } | undefined;
      if (d?.type === 'text_delta' && d.text)
        yield { type: 'text-delta', text: d.text };
      else if (d?.type === 'thinking_delta' && d.thinking)
        yield { type: 'reasoning-delta', text: d.thinking };
    } else if (v.type === 'content_block_stop') {
      // A closed thinking block ends the reasoning part; harmless for text blocks.
      yield { type: 'reasoning-end' };
    } else if (v.type === 'message_stop') yield { type: 'finish' };
    else if (v.type === 'error')
      yield bad(
        String(
          (v.error as { message?: string } | undefined)?.message ??
            'Stream error',
        ),
      );
  }
}

/** AI SDK UI message stream (SSE with `text-delta`, `reasoning-delta`, `tool-input-available`, `finish`, `error`). */
export async function* fromAIStream(source: Source): AsyncGenerator<ChatChunk> {
  for await (const { data } of fromSSE(source)) {
    if (data.trim() === '[DONE]') return;
    const parsed = parse(data);
    if (!parsed.ok) {
      yield bad('Malformed stream line');
      continue;
    }
    const v = parsed.value;
    switch (v.type) {
      case 'text-delta':
        if (typeof v.delta === 'string')
          yield { type: 'text-delta', text: v.delta };
        break;
      case 'reasoning-delta':
        if (typeof v.delta === 'string')
          yield { type: 'reasoning-delta', text: v.delta };
        break;
      case 'reasoning-end':
        yield { type: 'reasoning-end' };
        break;
      case 'tool-input-available':
        yield {
          type: 'tool-call',
          id: str(v.toolCallId),
          name: str(v.toolName),
          input: v.input,
        };
        break;
      case 'tool-output-available':
        yield { type: 'tool-result', id: str(v.toolCallId), output: v.output };
        break;
      case 'source-url':
        yield {
          type: 'source',
          url: str(v.url),
          title: typeof v.title === 'string' ? v.title : undefined,
        };
        break;
      case 'error':
        yield bad(str(v.errorText, 'Stream error'));
        break;
      case 'finish':
        yield { type: 'finish' };
        break;
    }
  }
}
