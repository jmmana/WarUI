/** Race motion of `war-bar-chart`: bars slide to their new rank; loaded with `race`. */
import type { StreamController } from '../bar-chart-stream.js';

/** Creates the keyframes that slide or fade one bar into place. */
function createSlideKeyframes(
  fade: boolean,
  horizontal: boolean,
  shift: number,
): Keyframe[] {
  if (fade) return [{ opacity: 0 }, { opacity: 1 }];
  const axis = horizontal ? 'translateY' : 'translateX';
  return [{ transform: `${axis}(${shift}px)` }, { transform: 'none' }];
}

/** Slides each bar from where it was to where it now is. */
export function applyRaceSlide(c: StreamController): void {
  const race = c.host.race;
  if (!race || !c.host.geometry) return;
  const { shapes, categories, horizontal, plot } = c.host.geometry;
  const root = c.host.element.shadowRoot;
  const fade =
    c.reduced && c.host.liveOptions?.motion?.reducedMotionStrategy === 'fade';
  const places = new Map<string, number>();
  const edge = horizontal ? plot.y + plot.height : plot.x + plot.width;
  const finished: Promise<unknown>[] = [];
  if (race.interruptBehavior !== 'complete')
    c.moving.forEach((a) => a.cancel());
  else c.moving.forEach((a) => a.finish());
  c.moving = [];
  for (const shape of shapes) {
    const id = `${categories[shape.category]}|${shape.series}`;
    const at = horizontal ? shape.y : shape.x;
    places.set(id, at);
    const old = c.places.get(id) ?? (c.places.size ? edge : at);
    if (old === at || (c.reduced && !fade)) continue;
    const node = root?.querySelector<SVGElement>(`[data-id="${shape.id}"]`);
    const shift = old - at;
    const animation = node?.animate?.(
      createSlideKeyframes(fade, horizontal, shift),
      {
        duration: race.transitionMs ?? 400,
        easing: race.easing ?? 'ease-in-out',
      },
    );
    if (animation) {
      c.moving.push(animation);
      finished.push(animation.finished.catch(() => undefined));
    }
  }
  c.places = places;
  if (!finished.length) return;
  c.host.emit('transition-start', { count: finished.length });
  void Promise.all(finished).then(() =>
    c.host.emit('transition-end', { count: finished.length }),
  );
}
