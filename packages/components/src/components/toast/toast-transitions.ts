import { warnToast } from './toast-warnings.js';

/** Resolved edge a toast travels toward, so keyframes can stay placement-aware. */
export type WarToastDirection = 'up' | 'down' | 'start' | 'end';

export type WarToastKeyframes =
  readonly Keyframe[] | ((direction: WarToastDirection) => readonly Keyframe[]);

export interface WarToastTransitionDefinition {
  enter: WarToastKeyframes;
  exit: WarToastKeyframes;
  /** Used instead of enter/exit under reduced motion; fade-only when omitted. */
  reduced?: WarToastKeyframes;
}

/** Properties that never trigger layout or paint on the compositor. */
export const COMPOSITOR_PROPERTIES: ReadonlySet<string> = new Set([
  'transform',
  'translate',
  'rotate',
  'scale',
  'opacity',
  'offset',
  'composite',
  'easing',
  'offsetDistance',
  'transformOrigin',
]);

const registry = new Map<string, WarToastTransitionDefinition>();

const DIRECTIONS: readonly WarToastDirection[] = ['up', 'down', 'start', 'end'];

/** Property names of keyframes that are not transform/opacity. */
export function findLayoutProperties(keyframes: WarToastKeyframes): string[] {
  const found = new Set<string>();
  for (const direction of typeof keyframes === 'function'
    ? DIRECTIONS
    : ['up' as const]) {
    const frames =
      typeof keyframes === 'function' ? keyframes(direction) : keyframes;
    for (const frame of frames)
      for (const key of Object.keys(frame))
        if (!COMPOSITOR_PROPERTIES.has(key)) found.add(key);
  }
  return [...found];
}

export function registerToastTransition(
  name: string,
  definition: WarToastTransitionDefinition,
): void {
  for (const part of ['enter', 'exit', 'reduced'] as const) {
    const frames = definition[part];
    if (frames === undefined) continue;
    const layout = findLayoutProperties(frames);
    if (layout.length > 0)
      warnToast(
        'WT-W014',
        `transition "${name}" ${part} animates ${layout.join(', ')}; use transform and opacity only.`,
      );
  }
  registry.set(name, definition);
}

export function unregisterToastTransition(name: string): boolean {
  return registry.delete(name);
}

export function getToastTransition(
  name: string,
): WarToastTransitionDefinition | undefined {
  return registry.get(name);
}

export function listToastTransitions(): string[] {
  return [...registry.keys()];
}

const FADE_IN: readonly Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
const FADE_OUT: readonly Keyframe[] = [{ opacity: 1 }, { opacity: 0 }];

/** Keyframes for one phase, honouring reduced motion and the direction. */
export function resolveToastKeyframes(
  name: string,
  phase: 'enter' | 'exit',
  direction: WarToastDirection,
  reduced: boolean,
): readonly Keyframe[] | undefined {
  const definition = registry.get(name);
  if (!definition) return undefined;
  if (reduced) {
    const variant = definition.reduced;
    if (variant === undefined) return phase === 'enter' ? FADE_IN : FADE_OUT;
    return typeof variant === 'function' ? variant(direction) : variant;
  }
  const frames = definition[phase];
  return typeof frames === 'function' ? frames(direction) : frames;
}
