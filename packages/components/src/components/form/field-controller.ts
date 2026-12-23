/** Binds a custom component to a path: `value` in, `onChange` out, and its state. */
import { handleFormCall } from './form-internal.js';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { WarForm } from './war-form.js';
import type { WarFormFieldSubscription } from './form-option-types.js';

export interface WarFieldBinding {
  name: string;
  value: unknown;
  /** Takes a value, or a change event of the component. */
  onChange: (next: unknown) => void;
  onBlur: () => void;
  /** Give it the element that takes focus. */
  ref: (element: Element | null | undefined) => void;
  /** The component must block editing while true, and say so (`aria-disabled`). */
  disabled: boolean;
  readOnly: boolean;
}

export type WarFieldState = Omit<WarFormFieldSubscription, 'value'>;

export interface WarFieldRender {
  field: WarFieldBinding;
  fieldState: WarFieldState;
}

export interface WarFieldOptions {
  /** The value the field starts with when the form gives none. */
  defaultValue?: unknown;
  disabled?: boolean;
  readOnly?: boolean;
}

/** The value inside an event of a component, or the argument itself. */
function getChangedValue(next: unknown): unknown {
  const target = (next as { target?: unknown } | null | undefined)?.target as
    { type?: unknown; checked?: unknown; value?: unknown } | undefined;
  if (!(next instanceof Object) || !target) return next;
  return target.type === 'checkbox' ? target.checked : target.value;
}

export interface WarFieldSource {
  /** What the component gets now. */
  get: () => WarFieldRender;
  /** Stops listening. */
  destroy: () => void;
}

/**
 * The binding of one path for any component; `handleUpdate` runs when the value
 * or the state changes. A controller field is always controlled.
 */
export function createFieldBinding(
  form: WarForm,
  path: string,
  handleUpdate: () => void,
  { defaultValue, ...access }: WarFieldOptions = {},
): WarFieldSource {
  form.register(path, {
    mode: 'controlled',
    ...(defaultValue !== undefined && { defaultValue }),
    ...access,
  });
  const stop = form.subscribeField(path, handleUpdate);
  // The state from before the form code arrived is drawn once it is here.
  void form.getState().then(handleUpdate, () => undefined);
  const onChange = (next: unknown): void =>
    void form.setValue(path, getChangedValue(next));
  const onBlur = (): void => void form.setTouched(path);
  const ref = (element: Element | null | undefined): void =>
    void handleFormCall(form, (engine) =>
      engine.calls.setFieldElement(path, element ?? undefined),
    );
  return {
    get: () => {
      const { dirty, touched, error, isLoadingDefault } =
        form.getFieldState(path);
      const fieldState = { dirty, touched, error, isLoadingDefault };
      const rule = { ...form.fields?.[path], ...access };
      const value = form.getValue(path) ?? defaultValue;
      return {
        field: {
          name: path,
          value,
          onChange,
          onBlur,
          ref,
          disabled: rule.disabled === true,
          readOnly: rule.readOnly === true,
        },
        fieldState,
      };
    },
    destroy: stop,
  };
}

/** `createFieldBinding` for a Lit element: it updates when the field changes. */
export class WarFieldController implements ReactiveController {
  #source: WarFieldSource | undefined;

  constructor(
    readonly host: ReactiveControllerHost,
    readonly form: () => WarForm,
    readonly path: string,
    readonly options: WarFieldOptions = {},
  ) {
    host.addController(this);
  }

  #getSource(): WarFieldSource {
    return (this.#source ??= createFieldBinding(
      this.form(),
      this.path,
      () => this.host.requestUpdate(),
      this.options,
    ));
  }

  get field(): WarFieldBinding {
    return this.#getSource().get().field;
  }

  get fieldState(): WarFieldState {
    return this.#getSource().get().fieldState;
  }

  /** Draws the component with what it needs. */
  render<T>(draw: (state: WarFieldRender) => T): T {
    return draw(this.#getSource().get());
  }

  hostDisconnected(): void {
    this.#source?.destroy();
    this.#source = undefined;
  }

  hostConnected(): void {
    this.host.requestUpdate();
  }
}
