import { createControlledAnswer } from '../../base/controlled-answer.js';
import { type WarTextBoxMetrics } from './text-box-multiline.js';
import { dependency } from './text-box-appearance.js';
import { getTextBoxHost } from './text-box-host.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { textBoxSequence } from './text-box-shared-state.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state fields of the text box. */
export class TextBoxStateBase extends WarElement {
  /** Text typed before hydration, until it has been reported. */
  protected adopted: string | undefined;

  protected lastCount = -1;

  protected observer?: ResizeObserver;

  protected themed: string[] = [];

  protected announceTimer?: ReturnType<typeof setTimeout>;

  protected lengthSeen?: number;

  protected history: string[] = [];

  protected future: string[] = [];

  protected metrics?: WarTextBoxMetrics;

  protected frame = 0;

  protected writeFrame = 0;

  protected delegated: string[] = [];

  protected readonly dependency = (event: Event): void => dependency(getTextBoxHost(this), event);

  protected listening?: Node;

  protected readonly localize = new LocalizeController(this);

  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected readonly uid = `war-text-box-${++textBoxSequence.value}`;

  protected text = '';

  protected hostValue = '';

  protected controlled?: boolean;

  protected assigned = false;

  /** Waits for the app to answer a value the user proposed in controlled mode. */
  protected readonly answer = createControlledAnswer<string>({
    wait: () => getTextBoxHost(this).answerWait,
    revert: () => getTextBoxHost(this).write(getTextBoxHost(this).hostValue),
    isComposing: () => getTextBoxHost(this).composing,
  });

  protected committed = '';

  protected composing = false;

  protected warnedSwitch = false;

  protected warnedName = false;

  protected reportedInvalid = false;

  /** Autofocus waits for a textarea whose feature was still loading. */
  protected focusLater = false;
}
