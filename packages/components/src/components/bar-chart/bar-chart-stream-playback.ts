import type { StreamController } from './bar-chart-stream.js';

export function seekFrame(c: StreamController, index: number): void {
  if (!c.frames.length) return;
  c.frame = Math.max(0, Math.min(c.frames.length - 1, index));
  c.latest = c.frames[c.frame]!;
  c.shown = c.host.data;
  c.flush();
  c.host.emit('frame-changed', {
    frame: c.frame,
    total: c.frames.length,
  });
}

export function playFrames(c: StreamController): void {
  if (c.playing || !c.frames.length) return;
  c.playing = true;
  if (c.frame === c.frames.length - 1) c.seek(0);
  const every =
    (c.host.race?.frameDurationMs ?? 800) /
    (c.host.playback?.speed || 1);
  c.playTimer = setInterval(() => {
    if (c.frame < c.frames.length - 1) c.seek(c.frame + 1);
    else if (c.host.playback?.loop) c.seek(0);
    else c.stop();
  }, every);
  c.host.requestUpdate();
}

/** Holds the chart while the user points at or focuses it. */
export function holdLiveStream(c: StreamController, reason: 'hover' | 'focus', on: boolean): void {
  const wanted =
    reason === 'hover'
      ? c.options.pauseOnHover
      : c.options.pauseOnFocus;
  if (!wanted) return;
  if (on) {
    clearTimeout(c.resumeTimer);
    c.pause(reason);
  } else if (c.autoReason) {
    const delay = c.options.autoResumeDelayMs ?? 0;
    if (!delay) c.resume(reason);
    else c.resumeTimer = setTimeout(() => c.resume(reason), delay);
  }
}

export function watchStaleData(c: StreamController): void {
  const after = c.options.staleAfterMs;
  clearTimeout(c.staleTimer);
  if (c.stale) c.setStale(false);
  if (after) c.staleTimer = setTimeout(() => c.setStale(true), after);
}

export function setStaleState(c: StreamController, stale: boolean): void {
  c.stale = stale;
  c.host.element.toggleAttribute(
    'data-stale',
    stale && c.options.staleStyle !== 'badge',
  );
  c.host.emit('stale-state-changed', { stale });
  c.host.requestUpdate();
}

export function scheduleFlush(c: StreamController): void {
  const render = c.host.liveRender ?? {};
  const mode = render.mode ?? (render.throttleMs ? 'throttle' : 'sync');
  if (c.hidden) return;
  if (mode === 'sync') c.flush();
  else if (mode === 'frame')
    c.timer ??= setTimeout(() => c.flush(), 16);
  else if (mode === 'throttle') {
    const wait = Math.max(render.throttleMs ?? 100, c.throttle);
    const since = Date.now() - c.lastCommit;
    if (since >= wait) c.flush();
    else if (render.trailing !== false)
      c.timer ??= setTimeout(() => c.flush(), wait - since);
  } else {
    c.waitStart ||= Date.now();
    clearTimeout(c.timer);
    if (Date.now() - c.waitStart >= (render.maxWaitMs ?? Infinity))
      c.flush();
    else
      c.timer = setTimeout(() => c.flush(), render.debounceMs ?? 200);
  }
}
