import { WarColorPicker } from './war-color-picker.js';
import { listen, release } from './teardown.js';
import type {
  ColorFormat,
  WarColorChangeEvent,
  WarColorPickerOptions,
} from './color-utils.js';

/**
 * Framework-agnostic integration layer (area 13): the vanilla core, the custom
 * element helpers and the controlled/model/action helpers every adapter shares.
 */
type Handle = WarColorPicker & {
  setValue(value: string | null, options?: { emit?: boolean }): void;
};
export interface ColorPickerInstance<F extends ColorFormat = 'hex'> {
  readonly element: WarColorPicker;
  getValue(): string;
  setValue(value: string, options?: { emit?: boolean }): void;
  destroy(): void;
  readonly options: WarColorPickerOptions<F>;
}
/** Mounts a picker into any host element without a framework. */
export function createColorPicker<F extends ColorFormat = 'hex'>(
  host: Element,
  options: WarColorPickerOptions<F> = {},
): ColorPickerInstance<F> {
  const doc = host.ownerDocument;
  const el = doc.createElement('war-color-picker') as Handle;
  el.displayMode = 'inline';
  if (options.value !== undefined) el.defaultValue = options.value;
  if (options.format) el.format = options.format;
  el.disabled = options.disabled === true;
  let suppress = false;
  const report =
    (cb: ((e: WarColorChangeEvent<F>) => void) | undefined) => () => {
      if (suppress) return;
      cb?.({
        value: el.currentValue as WarColorChangeEvent<F>['value'],
        format: (options.format ?? 'hex') as F,
      });
    };
  listen(el, el, 'valueInput', report(options.onInput));
  listen(el, el, 'valueChange', report(options.onChange));
  host.append(el);
  let alive = true;
  return {
    element: el,
    options,
    getValue: () => el.currentValue,
    setValue(value, o = {}) {
      suppress = o.emit !== true;
      try {
        el.setValue(value, { emit: o.emit === true });
      } finally {
        suppress = false;
      }
    },
    destroy() {
      if (!alive) return;
      alive = false;
      release(el);
      el.remove();
    },
  };
}

/** Idempotent registration; an alias gets its own subclass so it can coexist with the default tag. */
export function defineWarColorPicker(tagName = 'war-color-picker'): string {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, class extends WarColorPicker {});
  }
  return tagName;
}
/** Re-dispatches value events as the public war-input / war-change CustomEvents. */
export function forwardPublicEvents(el: HTMLElement): void {
  const send = (name: string) => () =>
    el.dispatchEvent(
      new CustomEvent(name, {
        bubbles: true,
        composed: true,
        detail: { value: (el as WarColorPicker).currentValue },
      }),
    );
  listen(el, el, 'valueInput', send('war-input'));
  listen(el, el, 'valueChange', send('war-change'));
}

/* ---- controlled / uncontrolled ---- */
export interface ControllableProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
/** The state machine behind the React adapter, usable by any host that re-renders. */
export class Controllable {
  private internal: string | undefined;
  private mode: 'controlled' | 'uncontrolled';
  constructor(
    private props: ControllableProps,
    private readonly warn: (message: string) => void = (m) => console.warn(m),
  ) {
    this.mode = props.value !== undefined ? 'controlled' : 'uncontrolled';
    this.internal = props.defaultValue;
  }
  get isControlled(): boolean {
    return this.mode === 'controlled';
  }
  get value(): string | undefined {
    return this.isControlled ? this.props.value : this.internal;
  }
  /** Called with each render's props; warns when the mode flips. */
  update(props: ControllableProps): void {
    const next = props.value !== undefined ? 'controlled' : 'uncontrolled';
    if (next !== this.mode) {
      this.warn(
        `WarColorPicker changed from ${this.mode} to ${next}; pick one mode for the lifetime of the component.`,
      );
      this.mode = next;
    }
    this.props = props;
  }
  /** A user change: always reported, applied only when uncontrolled. */
  propose(next: string): void {
    if (!this.isControlled) this.internal = next;
    this.props.onChange?.(next);
  }
}

/* ---- v-model style binding ---- */
export interface ModelBinding {
  set(value: string): void;
  dispose(): void;
}
export function createModelBinding(
  el: WarColorPicker,
  options: { lazy?: boolean; onUpdate: (value: string) => void },
): ModelBinding {
  let last = el.currentValue;
  const push = () => {
    const v = el.currentValue;
    if (v === last) return;
    last = v;
    options.onUpdate(v);
  };
  listen(el, el, 'valueChange', push);
  if (!options.lazy) listen(el, el, 'valueInput', push);
  return {
    set(value) {
      if (value === last) return;
      last = value;
      (el as Handle).setValue(value, { emit: false });
    },
    dispose: () => release(el),
  };
}

/* ---- action (Svelte style) ---- */
export interface ActionParams {
  value?: string;
  format?: string;
  disabled?: boolean;
  oninput?: (value: string) => void;
  onchange?: (value: string) => void;
}
export function colorPickerAction(
  node: HTMLElement,
  params: ActionParams = {},
) {
  let current = params;
  const picker = createColorPicker(node, {
    value: params.value as `#${string}` | undefined,
    disabled: params.disabled,
    onInput: (e) => current.oninput?.(e.value),
    onChange: (e) => current.onchange?.(e.value),
  });
  return {
    update(next: ActionParams) {
      current = next;
      if (next.value !== undefined && next.value !== picker.getValue())
        picker.setValue(next.value);
      picker.element.disabled = next.disabled === true;
    },
    destroy: () => picker.destroy(),
    instance: picker,
  };
}

/* ---- parity ---- */
export const OPTION_SCHEMA = {
  value: { type: 'string', description: 'Current color value' },
  format: {
    type: 'string',
    enum: ['hex', 'rgb', 'hsl', 'hsv', 'hwb', 'lab', 'oklab', 'oklch'],
  },
  disabled: { type: 'boolean', default: false },
} as const;
export const EVENT_MAP = {
  input: {
    core: 'valueInput',
    element: 'war-input',
    react: 'onInput',
    vue: 'input',
    angular: 'valueChange',
    svelte: 'oninput',
  },
  change: {
    core: 'valueChange',
    element: 'war-change',
    react: 'onChange',
    vue: 'change',
    angular: 'changeCommit',
    svelte: 'onchange',
  },
} as const;
export interface ConformanceStep {
  step: string;
  events: string[];
}
/** Runs the scripted interaction every adapter must reproduce and returns the normalized log. */
export function runConformance(el: WarColorPicker): ConformanceStep[] {
  const log: ConformanceStep[] = [];
  const seen: string[] = [];
  const record = (name: string) => () => seen.push(name);
  const off = [
    ['valueInput', 'input'],
    ['valueChange', 'change'],
  ].map(([event, label]) => {
    const fn = record(label!);
    el.addEventListener(event!, fn);
    return () => el.removeEventListener(event!, fn);
  });
  const run = (step: string, fn: () => void) => {
    seen.length = 0;
    fn();
    log.push({ step, events: [...seen] });
  };
  run('set value silently', () =>
    (el as Handle).setValue('#336699', { emit: false }),
  );
  run('set value with emit', () =>
    (el as Handle).setValue('#663399', { emit: true }),
  );
  run('disable', () => {
    el.disabled = true;
  });
  for (const o of off) o();
  return log;
}
