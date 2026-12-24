/* One step of a sequence over time; it can freeze and go on. */
import { setMapView } from './geo-map-actions.js';
import { computeViewAt, getStepView } from './geo-map-camera.js';
import type { GeoMapHost } from './geo-map-host.js';
import type { WarGeoCameraStep } from './geo-map-types.js';

interface Move {
  frame(now: number): void;
  end(isDone: boolean): void;
}

/** True when the user asked the system for less motion. */
function isStill(host: GeoMapHost): boolean {
  const view = (host as unknown as Node).ownerDocument!.defaultView;
  return !!view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Makes the move of one step; `jump` is the time of previous and next. */
function createMove(
  host: GeoMapHost,
  step: WarGeoCameraStep,
  jump: number | undefined,
  resolve: (isDone: boolean) => void,
): Move & { rebase(): void } {
  const to = getStepView(host, step);
  const isPause = step.type === 'pause';
  let duration = jump ?? step.duration ?? (isPause ? 1000 : 1200);
  if (!isPause && isStill(host)) duration = 0;
  let hold = step.hold ?? 0;
  let from = host.view;
  let start: number | undefined;
  let elapsed = 0;
  let isThere = false;
  return {
    frame(now) {
      start ??= now;
      elapsed = now - start;
      const t = duration ? Math.min(1, elapsed / duration) : 1;
      // While it only stays there, the camera is left alone.
      if (!isPause && !isThere)
        setMapView(
          host,
          computeViewAt(
            from,
            to,
            t,
            host.getSize(),
            step.type === 'flyTo' && !jump,
          ),
        );
      isThere = t >= 1;
      if (elapsed >= duration + hold) resolve(true);
    },
    // Goes on from the camera as it is now, with the time that was left.
    rebase() {
      from = host.view;
      hold = Math.max(0, hold - Math.max(0, elapsed - duration));
      duration = Math.max(0, duration - elapsed);
      start = undefined;
      elapsed = 0;
    },
    end: resolve,
  };
}

/** Runs moves on animation frames, one at a time. */
export function createRunner(host: GeoMapHost) {
  const view = (host as unknown as Node).ownerDocument!.defaultView!;
  let move: ReturnType<typeof createMove> | undefined;
  let frame = 0;
  let isPaused = false;
  const tick = (now: number) => {
    move?.frame(now);
    if (move && !isPaused) frame = view.requestAnimationFrame(tick);
  };
  const halt = () => view.cancelAnimationFrame(frame);
  return {
    run(step: WarGeoCameraStep, jump?: number): Promise<boolean> {
      return new Promise((done) => {
        const current = createMove(host, step, jump, (isDone) => {
          if (move !== current) return;
          move = undefined;
          halt();
          done(isDone);
        });
        move = current;
        if (!isPaused) frame = view.requestAnimationFrame(tick);
      });
    },
    pause(): void {
      isPaused = true;
      halt();
    },
    resume(): void {
      if (!isPaused) return;
      isPaused = false;
      move?.rebase();
      if (move) frame = view.requestAnimationFrame(tick);
    },
    cancel(): void {
      isPaused = false;
      move?.end(false);
    },
  };
}
