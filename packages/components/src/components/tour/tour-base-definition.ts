import { type Memory, createEmptyMemory } from './tour-memory.js';
import { type WarTourDefinition, type WarTourStep, type WarTourRule, matchesRule, fillVariables, validateSteps } from './tour-model.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseState } from './tour-base-state.js';

/** Memory, tour definitions, steps and registration of the tour. */
export abstract class WarTourBaseDefinition extends WarTourBaseState {
  // ---- data ----------------------------------------------------------------

  private get saved(): Memory {
    const host = getTourHost(this);
    host.memory ??= { ...createEmptyMemory(), ...this.load({}) };
    return host.memory;
  }
  private save(): void {
    if (!this.preview) this.store(this.saved);
  }
  /** The definition being run: a named tour or the `steps` property. */
  private get definition(): WarTourDefinition {
    const host = getTourHost(this);
    return (
      host.registry[this.tour] ??
      this.tours?.[this.tour] ?? {
        steps: this.adapt(this.steps, this.steps),
        version: this.version,
        audience: this.audience ?? undefined,
        from: this.schedule?.from,
        until: this.schedule?.until,
        maxViews: this.maxViews,
      }
    );
  }
  /**
   * All steps of the current tour.
   * @exception sync-public-contract Synchronous element member; callers: tour-card-body.ts, tour-base-definition.ts.
   */
  get allSteps(): readonly WarTourStep[] {
    if (this.pattern === 'form') return this.formSteps();
    const steps = this.definition.steps;
    return Array.isArray(steps) ? (steps as readonly WarTourStep[]) : [];
  }
  /** Whether a selector matches an element, false for an invalid selector. */
  private exists = (selector: string): boolean => {
    try {
      return Boolean(this.ownerDocument.querySelector(selector));
    } catch {
      return false;
    }
  };
  private now(): number {
    return this.clock ? this.clock() : Date.now();
  }
  private allowed(rule: WarTourRule | undefined): string {
    return matchesRule(rule, this.context ?? {}, this.exists, this.now());
  }
  /**
   * Indexes of the steps whose conditions hold.
   * @exception sync-public-contract Synchronous element member; callers: tour-card-body.ts, features/card.ts.
   */
  get visibleSteps(): number[] {
    return this.allSteps.flatMap((step, index) =>
      this.allowed(step.when) ? [] : [index],
    );
  }
  /**
   * The step that is showing.
   * @exception sync-public-contract Synchronous element member; callers: tour-card-geometry.ts, tour-base-catalog.ts.
   */
  get current(): WarTourStep | undefined {
    return this.allSteps[this.index];
  }
  private formSteps(): WarTourStep[] {
    const form = this.form ? this.ownerDocument.querySelector(this.form) : null;
    if (!form) return [];
    const fields = [
      ...form.querySelectorAll<HTMLInputElement>('input, select, textarea'),
    ].filter((field) => field.name && field.type !== 'hidden');
    const name = (field: HTMLInputElement) =>
      field.labels?.[0]?.textContent?.trim() || field.name;
    return [
      ...fields.map((field) => ({
        id: field.name,
        title: name(field),
        text: field.dataset['tip'] ?? '',
        target: field,
        interactive: true,
        advanceWhen: field.required ? { minLength: 1 } : undefined,
        hint: this.text('tourRequired', { name: name(field) }),
      })),
      {
        id: 'summary',
        title: this.text('tourSummary'),
        list: fields.map((field) => `${name(field)}: ${field.value || '—'}`),
      },
    ];
  }
  private fill(text = ''): string {
    return fillVariables(text, this.variables ?? {}, (value) =>
      this.format(value),
    );
  }
  /**
   * Problems found in the current steps.
   * @exception sync-public-contract Synchronous element member; callers: war-tour.ts, war-tour-catalog.test.ts.
   */
  validate(): string[] {
    return validateSteps(this.allSteps, this.exists);
  }
  /**
   * Adds a named tour.
   * @exception sync-public-contract Synchronous element member; callers: tour-base-catalog.ts, war-tour-catalog.test.ts.
   */
  register(name: string, definition: WarTourDefinition): void {
    const host = getTourHost(this);
    host.registry[name] = definition;
    this.requestUpdate();
  }
}
