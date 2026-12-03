/** Minimal surface the service needs from a spinner. */
export interface WarSpinnerTarget {
  active: boolean;
  /** Whether the spinner is asked to show, when that differs from `active` (overlay and wrapper modes use `loading`). */
  readonly requested?: boolean;
  show(reason?: string): Promise<void>;
  hide(reason?: string): Promise<void>;
}

export const DEFAULT_SPINNER_NAME = 'default';

/**
 * Shows and hides named spinners from anywhere, without a component in the template.
 * Calls made before a spinner exists are remembered and applied when it connects.
 */
export class WarSpinnerService {
  private readonly targets = new Map<string, Set<WarSpinnerTarget>>();
  private readonly desired = new Map<string, boolean>();

  /** Connects a spinner under a name; returns the function that disconnects it. */
  register(name: string, target: WarSpinnerTarget): () => void {
    let set = this.targets.get(name);
    if (!set) {
      set = new Set();
      this.targets.set(name, set);
    }
    set.add(target);
    const wanted = this.desired.get(name);
    if (wanted !== undefined) {
      if (wanted) void target.show('service');
      else void target.hide('service');
    }
    return () => {
      const current = this.targets.get(name);
      current?.delete(target);
      if (current?.size === 0) this.targets.delete(name);
    };
  }

  /** True when at least one spinner is registered under the name. */
  has(name: string = DEFAULT_SPINNER_NAME): boolean {
    return this.targets.has(name);
  }

  /** Shows the named spinners; returns false when none exists yet (the call is remembered). */
  show(name: string = DEFAULT_SPINNER_NAME, reason = 'service'): boolean {
    return this.apply(name, true, reason);
  }

  /** Hides the named spinners; repeated calls change nothing. */
  hide(name: string = DEFAULT_SPINNER_NAME, reason = 'service'): boolean {
    return this.apply(name, false, reason);
  }

  /** The state last requested for a name, or the state of its first spinner. */
  isActive(name: string = DEFAULT_SPINNER_NAME): boolean {
    const first = this.targets.get(name)?.values().next().value;
    return first
      ? (first.requested ?? first.active)
      : (this.desired.get(name) ?? false);
  }

  private apply(name: string, active: boolean, reason: string): boolean {
    this.desired.set(name, active);
    const set = this.targets.get(name);
    if (!set || set.size === 0) return false;
    for (const target of set) {
      if ((target.requested ?? target.active) === active) continue;
      void (active ? target.show(reason) : target.hide(reason));
    }
    return true;
  }
}

/** Shared page-level service used by every `war-spinner` that has a `name`. */
export const warSpinnerService = new WarSpinnerService();
