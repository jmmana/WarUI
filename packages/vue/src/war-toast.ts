import {
  inject,
  shallowRef,
  onScopeDispose,
  type App,
  type InjectionKey,
  type ShallowRef,
} from 'vue';
import {
  createToaster,
  type WarToasterStore,
  type WarToastHandle,
  type WarToastOptions,
  type WarToastSnapshot,
} from '@warlockcode/warui';

/** Injection key of the toaster the plugin installs. */
export const WAR_TOASTER: InjectionKey<WarToasterStore> = Symbol('war-toaster');

export interface WarToastApi {
  show(message: string, options?: WarToastOptions): WarToastHandle;
  success(message: string, options?: WarToastOptions): WarToastHandle;
  error(message: string, options?: WarToastOptions): WarToastHandle;
  dismiss(id: string): boolean;
  readonly store: WarToasterStore;
}

function api(store: WarToasterStore): WarToastApi {
  return {
    store,
    show: (message, options) => store.show(message, options),
    success: (message, options) =>
      store.show(message, { ...options, type: 'success' }),
    error: (message, options) =>
      store.show(message, { ...options, type: 'error' }),
    dismiss: (id) => store.dismiss(id),
  };
}

/** `app.use(WarToastPlugin, { toasterId })` provides the toaster and `$toast`. */
export const WarToastPlugin = {
  install(app: App, options: { toasterId?: string } = {}): void {
    const store = createToaster({ id: options.toasterId ?? 'default' });
    app.provide(WAR_TOASTER, store);
    app.config.globalProperties['$toast'] = api(store);
  },
};

/** The nearest provided toaster, or the default one outside the plugin. */
export function useToast(toasterId?: string): WarToastApi {
  const provided =
    toasterId === undefined ? inject(WAR_TOASTER, undefined) : undefined;
  return api(provided ?? createToaster({ id: toasterId ?? 'default' }));
}

/** Reactive toast list; unsubscribes with the current effect scope. */
export function useToasterState(
  toasterId?: string,
): ShallowRef<readonly WarToastSnapshot[]> {
  const store =
    (toasterId === undefined ? inject(WAR_TOASTER, undefined) : undefined) ??
    createToaster({ id: toasterId ?? 'default' });
  const state = shallowRef<readonly WarToastSnapshot[]>(store.getAll());
  const off = store.subscribe(() => {
    state.value = store.getAll();
  });
  onScopeDispose(off);
  return state;
}
