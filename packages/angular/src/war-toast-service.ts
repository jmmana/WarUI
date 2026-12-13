import {
  InjectionToken,
  inject,
  signal,
  DestroyRef,
  type Provider,
  type Signal,
} from '@angular/core';
import {
  createToaster,
  type WarToasterStore,
  type WarToastHandle,
  type WarToastOptions,
  type WarToastSnapshot,
} from '@warlockcode/warui';

export interface WarToastConfig {
  toasterId?: string;
}

export const WAR_TOAST_CONFIG = new InjectionToken<WarToastConfig>(
  'WAR_TOAST_CONFIG',
);

/** Injectable toast service; `state` is a signal of the current toasts. */
export class WarToastService {
  readonly store: WarToasterStore;
  private readonly toasts = signal<readonly WarToastSnapshot[]>([]);
  readonly state: Signal<readonly WarToastSnapshot[]> =
    this.toasts.asReadonly();

  constructor(config: WarToastConfig = {}, destroyRef?: DestroyRef) {
    this.store = createToaster({ id: config.toasterId ?? 'default' });
    this.toasts.set(this.store.getAll());
    const off = this.store.subscribe(() =>
      this.toasts.set(this.store.getAll()),
    );
    destroyRef?.onDestroy(off);
  }

  show(message: string, options?: WarToastOptions): WarToastHandle {
    return this.store.show(message, options);
  }

  success(message: string, options?: WarToastOptions): WarToastHandle {
    return this.store.show(message, { ...options, type: 'success' });
  }

  error(message: string, options?: WarToastOptions): WarToastHandle {
    return this.store.show(message, { ...options, type: 'error' });
  }

  dismiss(id: string): boolean {
    return this.store.dismiss(id);
  }
}

/** App configuration: `provideWarToast({ toasterId: 'main' })`. */
export function provideWarToast(config: WarToastConfig = {}): Provider[] {
  return [
    { provide: WAR_TOAST_CONFIG, useValue: config },
    {
      provide: WarToastService,
      useFactory: () =>
        new WarToastService(inject(WAR_TOAST_CONFIG), inject(DestroyRef)),
    },
  ];
}
