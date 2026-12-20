import type { WarToggleHistoryEntry } from './toggle-button-types.js';
import { WarToggleButtonBaseValueProperties } from './toggle-button-base-value-properties.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** Private state shared by every part of the toggle button. */
export abstract class WarToggleButtonBaseState extends WarToggleButtonBaseValueProperties {
  private readonly localizer = new LocalizeController(this);
  private announced: boolean | undefined;
  private warned = false;
  private pointerType: string | undefined;
  private refocus = false;
  private pressedState = false;
  private controlled = false;
  private writing = false;
  private initialized = false;
  private interacted = false;
  private keyActivation = false;
  private isDirty = false;
  private isTouched = false;
  private history: WarToggleHistoryEntry[] = [];
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
}
