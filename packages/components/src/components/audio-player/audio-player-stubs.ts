/** Fakes and stubs for the platform APIs a player uses (audio graph, fetch, media session, wrappers). */

/** A small fake of the Web Audio graph. */
export function audioPlayerFakeContext(level = 0.5): AudioContext {
  const node = () => ({ connect: () => undefined, disconnect: () => undefined });
  const ctx = {
    destination: node(),
    createMediaElementSource: () => node(),
    createAnalyser: () => ({
      ...node(),
      fftSize: 256,
      smoothingTimeConstant: 0.8,
      frequencyBinCount: 16,
      getByteFrequencyData: (a: Uint8Array) => a.fill(Math.round(level * 255)),
      getFloatTimeDomainData: (a: Float32Array) => a.fill(level),
    }),
    createBiquadFilter: () => ({ ...node(), type: '', frequency: { value: 0 }, gain: { value: 0 } }),
    decodeAudioData: () =>
      Promise.resolve({ getChannelData: () => new Float32Array([0, 0.5, -1, 0.25]) }),
    close: () => Promise.resolve(),
  };
  return ctx as unknown as AudioContext;
}

/** Replaces fetch with canned answers; returns the restore function. */
export function audioPlayerStubFetch(answers: Record<string, string | ArrayBuffer>): () => void {
  const g = globalThis as unknown as { fetch: unknown };
  const original = g.fetch;
  g.fetch = (url: string) => {
    const body = answers[String(url)];
    if (body === undefined) return Promise.reject(new Error(`No stub for ${String(url)}`));
    return Promise.resolve({
      ok: true,
      text: () => Promise.resolve(typeof body === 'string' ? body : ''),
      arrayBuffer: () =>
        Promise.resolve(typeof body === 'string' ? new TextEncoder().encode(body).buffer : body),
      blob: () => Promise.resolve(new Blob([typeof body === 'string' ? body : new Uint8Array(body)])),
    });
  };
  return () => {
    g.fetch = original;
  };
}

/** A fake navigator.mediaSession; returns what was registered. */
export function audioPlayerStubMediaSession(): {
  handlers: Record<string, () => void>;
  session: { metadata: Record<string, unknown> | null; playbackState: string };
  restore: () => void;
} {
  const handlers: Record<string, () => void> = {};
  const session = {
    metadata: null as Record<string, unknown> | null,
    playbackState: 'none',
    setActionHandler: (name: string, fn: () => void) => {
      handlers[name] = fn;
    },
  };
  const g = globalThis as unknown as { MediaMetadata?: unknown };
  const had = g.MediaMetadata;
  g.MediaMetadata = class {
    constructor(init: Record<string, unknown>) {
      Object.assign(this, init);
    }
  };
  Object.defineProperty(navigator, 'mediaSession', { value: session, configurable: true });
  return {
    handlers,
    session,
    restore: () => {
      g.MediaMetadata = had;
      Reflect.deleteProperty(navigator, 'mediaSession');
    },
  };
}

const wrapperSources = import.meta.glob<string>(
  [
    '../../../../react/src/generated/WarAudioPlayer.tsx',
    '../../../../angular/src/generated/WarAudioPlayer.ts',
    '../../../../vue/src/generated/WarAudioPlayer.ts',
    '../../../../../dotnet/src/WarUI.Blazor/Generated/WarAudioPlayer.razor.cs',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** The generated source of a framework wrapper. */
export function audioPlayerWrapper(kind: 'react' | 'angular' | 'vue' | 'blazor'): string {
  const hit = Object.entries(wrapperSources).find(([path]) =>
    kind === 'react'
      ? path.includes('/react/')
      : kind === 'angular'
        ? path.includes('/angular/')
        : kind === 'vue'
          ? path.includes('/vue/')
          : path.includes('dotnet'),
  );
  return hit?.[1] ?? '';
}
