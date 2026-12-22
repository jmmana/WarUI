/** What a chart shows while a chunk its picture depends on is still on its way. */
import { featuresLoading } from '../../base/features.js';

type ChunkHost = Parameters<typeof featuresLoading>[0];

const held = new WeakMap<object, unknown>();

/**
 * True while a needed picture waits for a chunk; asks for a repaint once the
 * loads settle, whether they worked or not.
 */
export function isAwaitingChunk(host: object, isNeeded: unknown): boolean {
  const run = isNeeded ? featuresLoading(host as ChunkHost) : undefined;
  void run?.then(() => (host as ChunkHost).requestUpdate('chunk', false));
  return !!run;
}

/** The new picture or, while waiting, the last one drawn (nothing before the first). */
export function getSteadyPicture<T>(host: object, isAwaiting: boolean, render: () => T): T {
  if (!isAwaiting) held.set(host, render());
  return (held.get(host) ?? []) as T;
}
