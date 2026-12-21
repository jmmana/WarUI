import { SpinnerBaseLifecycle } from './spinner-base-lifecycle.js';
import { getSpinnerHost } from './spinner-host.js';
import { getCurrentMessage } from './spinner-messages-render-state.js';

export class SpinnerBaseMessagesRenderState extends SpinnerBaseLifecycle {

  /** Currently displayed rotating tip message, or `undefined` when empty or hidden. */
  get currentMessage(): string | undefined { return getCurrentMessage(getSpinnerHost(this)); }
}
