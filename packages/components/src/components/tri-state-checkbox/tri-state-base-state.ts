import { WarElement } from '../../base/war-element.js';
import type { WarTriState } from './tri-state-types.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** Private state shared by every part of the tri-state checkbox. */
export abstract class TriStateBaseState extends WarElement {
  /** @internal Read and written by the history feature. */
  history: {
    from: WarTriState;
    to: WarTriState;
    at: number;
    source: string;
  }[] = [];

  /** @internal Read by the history feature. */
  recorded: WarTriState | undefined;


  private readonly localize = new LocalizeController(this);

  private readonly internals = this.attachInternals?.();


  private controlled: WarTriState | undefined;

  private active: WarTriState = 'unchecked';

  private initialized = false;

  private formDisabled = false;

  private interacting = false;

  private changedByUser = false;

  private contactRecorded = false;


  private customMessage = '';
}
