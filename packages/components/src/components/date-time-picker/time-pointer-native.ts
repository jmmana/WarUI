// ---- F11 / F12 / F13: pointer and touch ---------------------------------------------

export interface PointerLike {
  pointerType: string;
  clientX: number;
  clientY: number;
  pointerId: number;
}

export class PointerTracker {
  captured: number | undefined;
  startY = 0;
  lastY = 0;
  lastT = 0;
  velocity = 0;
  type = '';
  down(e: PointerLike, t = 0): void {
    this.captured = e.pointerId;
    this.type = e.pointerType;
    this.startY = this.lastY = e.clientY;
    this.lastT = t;
    this.velocity = 0;
  }
  move(e: PointerLike, t: number): number {
    if (this.captured !== e.pointerId) return 0;
    const dt = Math.max(1, t - this.lastT);
    this.velocity = (e.clientY - this.lastY) / dt;
    this.lastY = e.clientY;
    this.lastT = t;
    return e.clientY - this.startY;
  }
  up(e: PointerLike): { pointerType: string; velocity: number } {
    if (this.captured === e.pointerId) this.captured = undefined;
    return { pointerType: this.type, velocity: this.velocity };
  }
}

/** Resolves auto density to compact or touch and returns its hit size. */
export function resolveDensity(
  density: 'auto' | 'compact' | 'touch',
  coarse: boolean,
): { density: 'compact' | 'touch'; hitSize: number } {
  const d = density === 'auto' ? (coarse ? 'touch' : 'compact') : density;
  return { density: d, hitSize: d === 'touch' ? 44 : 32 };
}

/** Where a flick ends: momentum distance, snapped to the item height, optionally looped. */
export function getSettledWheel(o: {
  offset: number;
  velocity: number;
  itemHeight: number;
  count: number;
  momentum?: boolean;
  snap?: boolean;
  loop?: boolean;
}): { index: number; offset: number } {
  let target = o.offset + (o.momentum === false ? 0 : o.velocity * 200);
  if (o.snap !== false)
    target = Math.round(target / o.itemHeight) * o.itemHeight;
  let index = Math.round(target / o.itemHeight);
  index = o.loop
    ? ((index % o.count) + o.count) % o.count
    : Math.min(o.count - 1, Math.max(0, index));
  return { index, offset: index * o.itemHeight };
}


// ---- F14: native fallback ------------------------------------------------------------

/** Tells whether the native time input should be used. */
export function canUseNative(
  useNative: 'never' | 'mobile' | 'always',
  env: { mobile: boolean; supportsTimeInput: boolean },
): boolean {
  if (!env.supportsTimeInput) return false;
  return useNative === 'always' || (useNative === 'mobile' && env.mobile);
}

/** Returns the input mode, enter key hint and autocomplete attributes for the hour cycle. */
export function getKeyboardAttributes(hourCycle: 'h12' | 'h23'): {
  inputmode: string;
  enterkeyhint: string;
  autocomplete: string;
} {
  return {
    inputmode: hourCycle === 'h23' ? 'numeric' : 'text',
    enterkeyhint: 'done',
    autocomplete: 'off',
  };
}

/** Returns how many pixels the on-screen keyboard covers. */
export function getKeyboardInset(
  layoutHeight: number,
  visualHeight: number,
  offsetTop = 0,
): number {
  return Math.max(0, layoutHeight - visualHeight - offsetTop);
}
