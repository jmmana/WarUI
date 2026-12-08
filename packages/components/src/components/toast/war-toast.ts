import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  createToaster,
  type WarToastHandle,
  type WarToastType,
} from './toast-store.js';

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

  private handle?: WarToastHandle;

  constructor() {
    super();
    this.open = false;
    this.message = '';
    this.type = 'neutral';
    this.toasterId = 'default';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(() => {
      const handle = this.handle;
      this.handle = undefined;
      handle?.dismiss({ reason: 'unmount' });
    });
    this.requestUpdate();
  }

  protected override updated(changed: PropertyValues): void {
    if (!this.open) {
      this.handle?.dismiss({ reason: 'api' });
      return;
    }
    const patch = {
      message: this.message,
      description: this.description,
      type: this.type,
      duration: this.duration,
    };
    if (this.handle?.isActive()) {
      if (changed.size) this.handle.update(patch);
      return;
    }
    const handle = createToaster({ id: this.toasterId }).show(this.message, {
      ...patch,
      id: this.toastId,
    });
    this.handle = handle;
    void handle.closed.then(({ reason }) => {
      if (this.handle !== handle) return;
      this.handle = undefined;
      this.open = false;
      this.emit('open-change', { open: false, reason });
    });
  }
}

defineWarElement('toast', WarToast);
