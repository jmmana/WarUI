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

/** Gives the form `disabled` and `readOnly` again whenever `options` changed. */
function createAccessSync(
  form: WarForm,
  path: string,
  options: WarFieldOptions,
): () => void {
  const getKey = () => `${options.disabled} ${options.readOnly}`;
  let sent = getKey();
  return () => {
    if (getKey() === sent) return;
    sent = getKey();
    const access = {
      disabled: options.disabled === true,
      readOnly: options.readOnly === true,
    };
    void handleFormCall(form, (engine) => engine.calls.setAccess(path, access));
  };
}

/** What the component gets now. */
function getFieldRender(
  form: WarForm,
  path: string,
  options: WarFieldOptions,
  handlers: Pick<WarFieldBinding, 'onChange' | 'onBlur' | 'ref'>,
): WarFieldRender {
  const state = form.getFieldState(path);
  const rule = form.fields?.[path];
  return {
    field: {
      name: path,
      value: form.getValue(path) ?? options.defaultValue,
      ...handlers,
      disabled: (options.disabled ?? rule?.disabled) === true,
      readOnly: (options.readOnly ?? rule?.readOnly) === true,
    },
    fieldState: {
      dirty: state.dirty,
      touched: state.touched,
      error: state.error,
      errors: state.errors,
      invalid: state.invalid,
      warnings: state.warnings,
      infos: state.infos,
      isLoadingDefault: state.isLoadingDefault,
    },
  };
}

/**
 * The binding of one path for any component; `handleUpdate` runs when the value
 * or the state changes. A controller field is always controlled. `disabled` and
 * `readOnly` are read from `options` each time, so they may change.
 */
export function createFieldBinding(
  form: WarForm,
  path: string,
  handleUpdate: () => void,
  options: WarFieldOptions = {},
): WarFieldSource {
  const { defaultValue, disabled, readOnly } = options;
  form.register(path, {
    mode: 'controlled',
    ...(defaultValue !== undefined && { defaultValue }),
    ...(disabled !== undefined && { disabled }),
    ...(readOnly !== undefined && { readOnly }),
  });
  const syncAccess = createAccessSync(form, path, options);
  let isDone = false;
  const tell = () => void (isDone || handleUpdate());
  const stop = form.subscribeField(path, tell);
  // The state from before the form code arrived is drawn once it is here.
  void form.getState().then(tell, () => undefined);
  const onChange = (next: unknown): void =>
    void form.setValue(path, getChangedValue(next));
  const onBlur = (): void => void form.setTouched(path);
  const ref = (element: Element | null | undefined): void =>
    void handleFormCall(form, (engine) =>
      engine.calls.setFieldElement(path, element ?? undefined),
    );
  return {
    get: () => {
      syncAccess();
      return getFieldRender(form, path, options, { onChange, onBlur, ref });
    },
    destroy: () => {
      isDone = true;
      stop();
    },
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
