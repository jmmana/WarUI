import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { WarToastType } from './toast-store.js';
import type * as Queue from './features/queue.js';
import { defineFeatures } from '../../base/features.js';

/**
 * Declarative toast: while `open` is set, one toast exists in the toaster
 * named by `toaster-id`, shared with the imperative `toast()` queue.
 *
 * @tag war-toast
 *
 * @fires {CustomEvent<{open:boolean,reason:string}>} war-open-change - The toast closed by itself, by the user or by code.
 */
export class WarToast extends WarElement {
  static override properties = {
    open: { type: Boolean, reflect: true },
    message: { type: String },
    description: { type: String },
    type: { type: String },
    duration: { type: Number },
    toastId: { type: String, attribute: 'toast-id' },
    toasterId: { type: String, attribute: 'toaster-id' },
  };

  declare open: boolean;
  declare message: string;
  declare description: string | undefined;
  declare type: WarToastType;
  declare duration: number | undefined;
  declare toastId: string | undefined;
  declare toasterId: string;

  /** Loaded when the toast opens; `toast/full` loads it up front. */
  static override features = defineFeatures({
    queue: {
      props: { open: false },
      load: () => import('./features/queue.js'),
    },
  });

  constructor() {
    super();
    this.open = false;
    this.message = '';
    this.type = 'neutral';
    this.toasterId = 'default';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() =>
      this.feature<typeof Queue>('queue')?.release(this),
    );
    this.requestUpdate();
  }

  protected override updated(changed: PropertyValues): void {
    this.feature<typeof Queue>('queue')?.sync(this, changed);
  }
}

defineWarElement('toast', WarToast);
