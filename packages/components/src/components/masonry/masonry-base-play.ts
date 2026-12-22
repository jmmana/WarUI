import type { Animatable, MasonryRunMove } from './masonry-types.js';
import { getMasonryHost, type MasonryHost } from './masonry-host.js';
import { MasonryBaseRun } from './masonry-base-run.js';

/** Move animations of the masonry. */
export abstract class MasonryBasePlay extends MasonryBaseRun {
  /** Play, run by the default mount. @exception default-path */
  private play(
    moves: MasonryRunMove[],
  ): void {
    const host = getMasonryHost(this);
    const motion = host.motionSpec();
    if (
      !host.animated ||
      host.reduced ||
      this.dataSaving ||
      host.degraded ||
      motion.duration <= 0
    )
      return;
    const order = moves.length;
    const animations: Animation[] = [];
    moves.forEach((move, index) => {
      const animation = this.createMoveAnimation(move, index, order, motion);
      if (animation) animations.push(animation);
    });
    if (!animations.length) return;
    this.cancelAnimations(false);
    host.running = animations;
    this.send('animation-start', { count: animations.length });
    void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (host.running === animations) {
        host.running = [];
        this.send('animation-end', { count: animations.length });
      }
    });
  }

  private createMoveAnimation(
    { element, from, to }: MasonryRunMove,
    index: number,
    order: number,
    motion: ReturnType<MasonryHost['motionSpec']>,
  ): Animation | undefined {
    const host = getMasonryHost(this);
    const target = element as Animatable;
    if (typeof target.animate !== 'function') return undefined;
    const rank =
      host.staggerFrom === 'end'
        ? order - 1 - index
        : host.staggerFrom === 'center'
          ? Math.abs(index - (order - 1) / 2)
          : index;
    const options: KeyframeAnimationOptions = {
      duration: motion.duration,
      easing: motion.easing,
      delay: rank * motion.stagger,
      fill: 'backwards',
    };
    const place = (point: { x: number; y: number }) =>
      `translate(${point.x}px, ${point.y}px)`;
    if (!from) {
      if (motion.enter === 'none') return undefined;
      return target.animate(
        [
          {
            opacity: 0,
            transform: `${place(to)} ${motion.enter === 'scale' ? 'scale(0.85)' : ''}`,
          },
          { opacity: 1, transform: place(to) },
        ],
        options,
      );
    }
    if (from.x === to.x && from.y === to.y) return undefined;
    return target.animate(
      [{ transform: place(from) }, { transform: place(to) }],
      options,
    );
  }

  /** Stops moving items; they jump to their final place. @exception default-path */
  cancelAnimations(notify = true): void {
    const host = getMasonryHost(this);
    const running = host.running;
    host.running = [];
    for (const animation of running) animation.cancel();
    if (notify && running.length)
      this.send('animation-cancel', { count: running.length });
  }
}
