import { WarElement } from '../../base/war-element.js';
import type { WarPasswordInputEstimate } from './strength.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** Private state shared by every part of the password input. */
export abstract class PasswordInputBaseState extends WarElement {
  private estimate: WarPasswordInputEstimate = { score: 0, bits: 0 };

  private checkRequest = 0;

  private countdown?: ReturnType<typeof setInterval>;

  private unlockTimer?: ReturnType<typeof setTimeout>;

  private form?: HTMLFormElement;


  private readonly localize = new LocalizeController(this);

  private readonly internals: ElementInternals | undefined =
    this.attachInternals?.();

  private hideTimer?: ReturnType<typeof setTimeout>;

  private characterTimer?: ReturnType<typeof setTimeout>;

  private touch = false;

  private capsDismissed = false;

  private restoringFocus = false;
}
