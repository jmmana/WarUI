import type { WarTourDefinition, WarTourStep } from './tour-model.js';
import { createEmptyMemory } from './tour-memory.js';
import type { WarTourState, WarTourCause } from './tour-types.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseDefinition } from './tour-base-definition.js';

/** Loading tours, completion, reset, state and blocking reasons of the tour. */
export abstract class WarTourBaseCatalog extends WarTourBaseDefinition {
  /**
   * Reads a tour from JSON text or data; returns false when unusable.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-catalog.test.ts, war-tour.test.ts.
   */
  loadTour(source: unknown, name = ''): boolean {
    let data: unknown = source;
    try {
      if (typeof source === 'string') data = JSON.parse(source);
      const definition = (
        Array.isArray(data) ? { steps: data } : data
      ) as WarTourDefinition;
      if (
        !Array.isArray(definition?.steps) ||
        definition.steps.some(
          (step: WarTourStep | null) => typeof step?.title !== 'string',
        )
      )
        throw new TypeError('A tour needs steps with titles');
      if (name) this.register(name, definition);
      else this.steps = definition.steps;
      return true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }
  /**
   * Whether this version of a tour was finished.
   * @exception sync-public-contract Synchronous element member; callers: features/panels.ts, tour-base-catalog.ts.
   */
  isCompleted(name = this.tour): boolean {
    const host = getTourHost(this);
    const definition = host.registry[name] ?? this.tours?.[name];
    return host.saved.done[name] === (definition?.version ?? this.version);
  }
  /**
   * Forgets saved progress.
   * @exception sync-public-contract Synchronous element member; callers: war-tour-catalog.test.ts.
   */
  reset(): void {
    const host = getTourHost(this);
    host.memory = createEmptyMemory();
    this.store(null);
    host.shown = 0;
    host.fired = {};
    this.requestUpdate();
  }
  /**
   * @exception sync-public-contract Synchronous element member; callers: war-tour.ts, war-tour-catalog.test.ts.
   */
  getState(): WarTourState {
    const host = getTourHost(this);
    return {
      open: this.opened,
      paused: host.paused,
      tour: this.tour,
      index: this.index,
      step: this.current?.id ?? '',
      count: this.visibleSteps.length,
      completed: Object.keys(host.saved.done),
    };
  }
  /**
   * Why a tour would not start now; empty when it would.
   * @exception sync-public-contract Synchronous element member; callers: tour-base-starting.ts, war-tour-catalog.test.ts.
   */
  blockedReason(name = this.tour, cause: WarTourCause = 'auto'): string {
    const host = getTourHost(this);
    const definition = host.registry[name] ?? this.tours?.[name];
    if (name && !definition) return `unknown tour "${name}"`;
    const target = definition ?? host.definition;
    const audience = host.allowed(target.audience);
    if (audience) return audience;
    const date = host.allowed({ from: target.from, until: target.until });
    if (date) return date;
    const missing = target.requires?.find((other) => !this.isCompleted(other));
    if (missing) return `finish "${missing}" first`;
    if (this.preview || cause === 'api' || cause === 'button') return '';
    if (host.saved.hidden.includes(name)) return 'hidden by the user';
    if (this.isCompleted(name)) return 'already completed';
    if (target.maxViews && (host.saved.views[name] ?? 0) >= target.maxViews)
      return `shown ${target.maxViews} times already`;
    if (this.cap && host.shown >= this.cap) return 'session limit reached';
    return this.busy();
  }
  private busy(): string {
    const guards = this.startGuards ?? [];
    const doc = this.ownerDocument;
    if (guards.includes('modal') && doc.querySelector('dialog[open]'))
      return 'a dialog is open';
    if (
      guards.includes('typing') &&
      doc.activeElement?.matches('input, textarea, [contenteditable]')
    )
      return 'the user is typing';
    if (
      guards.includes('dirty') &&
      [...doc.querySelectorAll<HTMLInputElement>('form input')].some(
        (input) => input.value !== input.defaultValue,
      )
    )
      return 'a form has unsaved changes';
    return '';
  }
}
