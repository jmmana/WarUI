import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { DebugLog, getMiddlewareChain } from './combo-middleware.js';
import { type MiddlewareContext, type MiddlewareOperation, type PluginContext, type StateChangeAction, type WarComboBoxMiddleware, type WarComboBoxPlugin, type WarComboBoxState } from './combo-extend.js';
import { ALL, CREATE, MORE } from './combo-box-actions.js';
import { getFieldValue } from './combo-box-values.js';
import { ComboBoxMessageMethods } from './combo-box-base-message-methods.js';

/** Events, middleware pipeline, plugins and the debug log. */
export abstract class ComboBoxPluginMethods extends ComboBoxMessageMethods {
  public abstract get selectedValues(): readonly unknown[];

  protected readonly debug = new DebugLog();

  protected installed: {
    plugin: WarComboBoxPlugin;
    ctx: PluginContext;
    off: (() => void) | undefined;
  }[] = [];

  protected action: StateChangeAction | undefined;

  protected chooseDepth = 0;

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.devtools && name !== 'debug') {
      const entry = this.debug.record('event', name, detail);
      if (entry) super.emit('debug', entry);
    }
    return super.emit(name, detail, options);
  }

  protected currentState(): WarComboBoxState {
    return {
      open: this.open,
      inputValue: this.inputValue,
      highlightedIndex: this.tracker.index,
      value: this.multiple ? this.selectedValues : this.selectedValue,
    };
  }

  /** Lets `stateReducer` adjust a transition. Returns the changes to apply. */
  protected reduce(
    type: StateChangeAction,
    changes: Partial<WarComboBoxState>,
    state: WarComboBoxState = this.currentState(),
  ): Partial<WarComboBoxState> {
    if (!this.stateReducer && !this.devtools) return changes;
    const final = this.stateReducer
      ? { ...changes, ...this.stateReducer(state, { type, changes }) }
      : changes;
    if (this.devtools) {
      const entry = this.debug.record('reducer', type, {
        proposed: changes,
        final,
      });
      if (entry) super.emit('debug', entry);
      this.debug.snapshot(state);
    }
    return final;
  }

  protected get pipeline(): WarComboBoxMiddleware[] {
    return [
      ...this.installed.flatMap((i) => i.plugin.middleware ?? []),
      ...this.middleware,
    ];
  }

  /** Runs `last` inside the middleware chain. Returns the context. */
  protected through<T>(
    operation: MiddlewareOperation,
    input: T,
    result: unknown,
    last: (ctx: MiddlewareContext<T>) => void,
  ): MiddlewareContext<T> {
    const ctx: MiddlewareContext<T> = {
      operation,
      input,
      result,
      stopped: false,
    };
    const list = this.pipeline;
    if (!list.length) {
      last(ctx);
      return ctx;
    }
    getMiddlewareChain(list)(ctx, () => last(ctx));
    if (this.devtools) {
      const entry = this.debug.record('middleware', operation, {
        layers: list.map((l) => l.name || 'anonymous'),
        stopped: ctx.stopped,
      });
      if (entry) super.emit('debug', entry);
    }
    return ctx;
  }

  /** What the devtools recorded: state, events, reducer diffs, middleware traces and plugins. */
  inspect(): {
    label: string;
    state: WarComboBoxState;
    events: unknown[];
    reducer: unknown[];
    middleware: unknown[];
    plugins: { name: string; version: string }[];
    snapshots: number;
  } {
    const of = (kind: string) =>
      this.debug.entries.filter((e) => e.kind === kind);
    return {
      label: this.debugLabel,
      state: this.currentState(),
      events: of('event'),
      reducer: of('reducer'),
      middleware: of('middleware'),
      plugins: this.installed.map((i) => ({
        name: i.plugin.name,
        version: i.plugin.version,
      })),
      snapshots: this.debug.snapshots.length,
    };
  }

  /** Pauses or resumes recording. */
  recordDebug(on: boolean): void {
    this.debug.paused = !on;
  }

  /** The recorded trace as JSON text. Nothing is sent anywhere. */
  exportTrace(): string {
    return this.debug.export();
  }

  /** Goes back to a recorded state (time travel). */
  restoreSnapshot(index: number): boolean {
    const snap = this.debug.snapshots[index];
    if (!snap) return false;
    this.model.setInputValue(snap.inputValue, { emitEvent: false });
    this.setOpen(snap.open);
    this.requestUpdate();
    return true;
  }

  protected installPlugins(): void {
    this.removePlugins();
    for (const plugin of this.plugins) {
      const ctx: PluginContext = {
        host: this as unknown as PluginContext['host'],
        options: { ...plugin.options },
      };
      const off = plugin.setup?.(ctx);
      this.installed.push({
        plugin,
        ctx,
        off: typeof off === 'function' ? off : undefined,
      });
      if (this.devtools) this.debug.record('plugin', plugin.name, 'setup');
    }
  }

  protected removePlugins(): void {
    for (const { plugin, ctx, off } of this.installed.splice(0)) {
      off?.();
      plugin.teardown?.(ctx);
    }
  }

  protected override optionParts(option: OptionItem<unknown>): string {
    let parts = '';
    if (option.id === CREATE || option.id === ALL || option.id === MORE)
      parts += ' option-action';
    if (getFieldValue(option.item, this.separatorField)) parts += ' option-separated';
    if (getFieldValue(option.item, this.readonlyField)) parts += ' option-readonly';
    return parts;
  }
}
