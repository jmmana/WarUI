import type { CSSResultGroup } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { reducedMotion, forcedColors } from '../../base/styles.js';
import { selectStyles } from './select-styles.js';
import { selectActionStyles } from './select-action-styles.js';
import { selectStateStyles } from './select-state-styles.js';
import { selectDisplayStyles } from './select-display-styles.js';
import type { Item } from './select-model.js';
import { SelectElementValue } from './select-element-value.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';


let nextId = 0;

/** Internal layer of `war-select`. */
export abstract class SelectElement extends SelectElementValue {
  static readonly formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: true,
  };


  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    forcedColors,
    selectStyles,
    selectActionStyles,
    selectStateStyles,
    requiredLabelStyles,
    selectDisplayStyles,
  ];

  /** Option under the pointer press, or -1. */
  protected pressed = -1;


  private sequence = 0;

  protected readonly listeners = new Set<
    [name: string, handler: (event: CustomEvent) => void]
  >();


  /** Dispatches a component event with sequence details, returning false when cancelled. */
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (typeof detail === 'object' && detail !== null) {
      Object.defineProperties(detail, {
        sequence: { value: ++this.sequence, configurable: true },
        timestamp: { value: Date.now(), configurable: true },
      });
    }
    const event = new CustomEvent<T>(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: options.cancelable ?? false,
    });
    const allowed = this.dispatchEvent(event);
    for (const [wanted, handler] of this.listeners)
      if (wanted === '*' || wanted === name) handler(event);
    return allowed && !event.defaultPrevented;
  }


  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected readonly uid = `war-select-${++nextId}`;

  protected items: Item[] = [];

  protected anchor: unknown;

  protected known: Item[] = [];

  protected view: Item[] = [];

  protected remembered: Item | undefined;

  protected shown = false;

  protected composing = false;

  protected touchedState = false;

  protected resolving: unknown;

  protected typed = '';

  protected typedTimer: ReturnType<typeof setTimeout> | undefined;

  protected searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected observer: ResizeObserver | undefined;


  /** Reveals validation errors when the form reports the control invalid. */
  constructor() {
    super();
    this.addEventListener('invalid', () => (this.reveal = true));
  }
}

