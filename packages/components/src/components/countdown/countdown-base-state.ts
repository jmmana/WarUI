import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarCountdownState } from './countdown-types.js';

/** Private state shared by every part of the countdown. */
export abstract class CountdownBaseState extends WarElement {
  private burst: string[] = [];

  private changeLog: string[] = [];

  private hadFocus = false;

  private burstTimer: ReturnType<typeof setTimeout> | undefined;

  private phase: 'waiting' | 'early' | 'live' | undefined;

  private lastActivity = 0;

  private fired = new Set<string>();

  private hiddenPause = false;

  private lastSnapshot = '';

  private channel: BroadcastChannel | undefined;

  private startTimer: ReturnType<typeof setTimeout> | undefined;

  private peakMs = 0;

  private readonly i18n = new LocalizeController(this);

  private timer: ReturnType<typeof setTimeout> | undefined;

  private startedAt: number | undefined;

  private shift = 0;

  private pausedAt: number | undefined;

  private serverOffset = 0;

  private current: WarCountdownState = 'idle';

  private remainingMs = 0;

  private elapsedMs = 0;

  private activeInstant: number | undefined;

  private activeIndex = -1;

  private lastSeconds: number | undefined;

  /** Lifecycle state: `idle`, `running`, `paused` or `finished`. */
  get state(): WarCountdownState {
    return this.current;
  }

  /** Milliseconds left (0 when counting up or finished). */
  get remaining(): number {
    return this.remainingMs;
  }

  /** Milliseconds elapsed since the start moment (0 when counting down toward a target). */
  get elapsed(): number {
    return this.elapsedMs;
  }

  /** Instant the countdown currently aims at, or `undefined`. */
  get activeTarget(): number | undefined {
    return this.activeInstant;
  }
}
