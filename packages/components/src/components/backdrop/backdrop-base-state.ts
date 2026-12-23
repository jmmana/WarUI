import { LocalizeController } from '../../controllers/localize-controller.js';
import { getEventLog, getState, applyDestroy } from './backdrop-lifecycle.js';
import { getBackdropHost } from './backdrop-host.js';
import { type WarBackdropState, type WarBackdropCause } from './backdrop-types.js';
import { computeState, isVisible, getScope, renderValue, closeHide, updateValue } from './backdrop-visibility.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the localisation handle, hooks and read-only state accessors of the backdrop. */
export class BackdropStateBase extends WarElement {
  protected readonly i18n = new LocalizeController(this);

  /** Hook asked before a user dismissal; return or resolve `false` to keep the backdrop open. */
  beforeDismiss: (() => boolean | Promise<boolean>) | undefined;

  /** Image probe used for lazy loading; replace it to control loading (tests, service workers). */
  imageLoader: (url: string) => Promise<boolean> = (url) =>
    new Promise((resolve) => {
      const image = new (this.ownerDocument.defaultView?.Image ?? Image)();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });

  /** Recent visibility events, newest last (at most 50), for tests and diagnostics. */
  get eventLog(): readonly string[] { return getEventLog(getBackdropHost(this)); }

  /** A snapshot of the state for tests; it does not depend on the markup. */
  getState(): { state: string; visible: boolean; loading: boolean; failed: boolean; modal: boolean; } { return getState(getBackdropHost(this)); }

  /** Releases listeners, timers and observers now; the element can be attached again later. */
  destroy(): void { applyDestroy(getBackdropHost(this)); }

  /** Lifecycle state: `hidden | pending (waiting for delay) | opening | open | closing`. */
  get state(): WarBackdropState { return computeState(getBackdropHost(this)); }

  /** Whether the layer is currently on screen (opening, open or closing). */
  get visible(): boolean { return isVisible(getBackdropHost(this)); }

  /** Where the layer sits: the viewport/positioned ancestor (`page`) or a `container`. */
  get scope(): 'page' | 'container' { return getScope(getBackdropHost(this)); }

  /** Shows the backdrop. Resolves `true` once fully shown, `false` when cancelled, interrupted or hidden meanwhile. */
  show(): Promise<boolean> { return renderValue(getBackdropHost(this)); }

  /** Hides the backdrop. `cause` is validated; resolves `true` once fully hidden, `false` when cancelled or reopened. */
  hide(cause?: WarBackdropCause): Promise<boolean> { return closeHide(getBackdropHost(this), cause); }

  /** Re-measures the spotlight target, for example after layout changes the observers cannot see. */
  refresh(): void { updateValue(getBackdropHost(this)); }
}
