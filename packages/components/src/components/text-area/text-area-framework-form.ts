import type { WarTextArea } from './war-text-area.js';
import { createTextAreaListener } from './text-area-framework-events.js';

// ---------------------------------------------------------------------------
// F06 — Forms & State Store Integration
// ---------------------------------------------------------------------------

export interface WarTextAreaFormSnapshot {
  readonly value: string;
  readonly defaultValue: string;
  readonly dirty: boolean;
  readonly pristine: boolean;
  readonly touched: boolean;
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly hasPendingExternalUpdate: boolean;
}

export interface WarTextAreaFormBindingOptions {
  initialValue?: string;
  deferExternalUpdates?: boolean;
  onChange?: (snapshot: WarTextAreaFormSnapshot) => void;
  onExternalDeferred?: (pendingValue: string) => void;
}

export interface WarTextAreaFormRecipe {
  readonly id:
    | 'react-hook-form'
    | 'angular-reactive-forms'
    | 'vue-pinia'
    | 'blazor-editform';
  readonly framework: 'react' | 'angular' | 'vue' | 'blazor';
  readonly title: string;
  readonly apiSurface: string;
  readonly snippet: string;
}

export const TEXT_AREA_FORM_RECIPES: readonly WarTextAreaFormRecipe[] =
  /* @__PURE__ */ Object.freeze([
    {
      id: 'react-hook-form',
      framework: 'react',
      title: 'React Hook Form (Controller / register)',
      apiSurface: 'Controller, register',
      snippet: `<Controller name="bio" control={control} render={({ field, fieldState }) => (
  <WarTextArea
    name={field.name}
    value={field.value}
    error={fieldState.error?.message}
    deferExternalUpdates
    onChange={(e) => field.onChange(e.detail.value)}
    onTextAreaBlur={() => field.onBlur()}
  />
)} />`,
    },
    {
      id: 'angular-reactive-forms',
      framework: 'angular',
      title: 'Angular Reactive Forms (FormControl / ngModel)',
      apiSurface: 'FormControl, ngModel',
      snippet: `<war-text-area-angular
  [formControl]="bioControl"
  [deferExternalUpdates]="true"
  [error]="bioControl.invalid && bioControl.touched ? 'Required' : ''"
></war-text-area-angular>`,
    },
    {
      id: 'vue-pinia',
      framework: 'vue',
      title: 'Vue 3 v-model & Pinia Store',
      apiSurface: 'v-model, @change',
      snippet: `<WarTextArea
  v-model="store.notes"
  :defer-external-updates="true"
  @change="store.markDirty()"
/>`,
    },
    {
      id: 'blazor-editform',
      framework: 'blazor',
      title: 'Blazor EditForm & DataAnnotations',
      apiSurface: '@bind-Value, ValidationMessage',
      snippet: `<EditForm Model="@model" OnValidSubmit="@HandleSubmit">
  <DataAnnotationsValidator />
  <WarTextArea @bind-Value="model.Bio" DeferExternalUpdates="true" />
</EditForm>`,
    },
  ]);

/** Applies the binding options that configure the element before the first sync. */
function applyFormBindingOptions(
  element: WarTextArea,
  options: WarTextAreaFormBindingOptions,
): void {
  if (options.deferExternalUpdates !== undefined) {
    element.deferExternalUpdates = options.deferExternalUpdates;
  } else {
    element.deferExternalUpdates = true;
  }
  if (options.initialValue !== undefined) {
    element.defaultValue = options.initialValue;
    element.value = options.initialValue;
  }
}

/** Reads the form-facing snapshot of the element state. */
function readFormSnapshot(element: WarTextArea): WarTextAreaFormSnapshot {
  const state = element.getState();
  return {
    value: state.value,
    defaultValue: state.defaultValue,
    dirty: state.dirty,
    pristine: state.pristine,
    touched: state.touched,
    valid: state.valid,
    errors: state.errors,
    hasPendingExternalUpdate: element.hasPendingExternalUpdate,
  };
}

/** Listens for the events that change the form state and returns a function that removes them all. */
function listenForFormEvents(element: WarTextArea, notify: () => void): () => void {
  const stopInput = createTextAreaListener(element, 'war-text-area-input', notify);
  const stopChange = createTextAreaListener(element, 'war-change', notify);
  const stopBlur = createTextAreaListener(element, 'war-text-area-blur', notify);
  const stopReset = createTextAreaListener(element, 'war-text-area-reset', notify);
  return () => {
    stopInput();
    stopChange();
    stopBlur();
    stopReset();
  };
}

/**
 * Connects a `WarTextArea` instance to a form library or external state store,
 * synchronizing values, dirty/touched state, resets, and deferred external updates
 * so outside updates never overwrite active user edits.
 */
export function createTextAreaFormBinding(
  element: WarTextArea,
  options: WarTextAreaFormBindingOptions = {},
): {
  getSnapshot(): WarTextAreaFormSnapshot;
  setValue(value: string): void;
  applyExternalUpdate(value: string): boolean;
  flushExternalUpdate(): boolean;
  reset(nextDefault?: string): void;
  destroy(): void;
} {
  applyFormBindingOptions(element, options);
  const readSnapshot = (): WarTextAreaFormSnapshot => readFormSnapshot(element);
  const notify = (): void => {
    options.onChange?.(readSnapshot());
  };
  const stopListening = listenForFormEvents(element, notify);

  return {
    getSnapshot: readSnapshot,
    setValue(value: string) {
      element.setValue(value);
      notify();
    },
    applyExternalUpdate(value: string) {
      const applied = element.applyExternalUpdate(value);
      if (!applied && element.pendingExternalUpdateValue !== undefined) {
        options.onExternalDeferred?.(element.pendingExternalUpdateValue);
      }
      notify();
      return applied;
    },
    flushExternalUpdate() {
      const flushed = element.flushExternalUpdate();
      notify();
      return flushed;
    },
    reset(nextDefault?: string) {
      if (nextDefault !== undefined) {
        element.defaultValue = nextDefault;
      }
      element.reset();
      notify();
    },
    destroy() {
      stopListening();
    },
  };
}
