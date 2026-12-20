import type {
  MenuEntry,
  CardActionSource,
  CardActionsHost,
  CardActionsDeps,
} from './card-actions-types.js';

/** Holds the confirmation, popup, running and toggle state and the constructor of the card actions. */
export class CardActionsStateBase {
  protected confirming?: MenuEntry & { source: CardActionSource };

  protected popup?: {
    owner: string;
    left: number;
    bottom: number;
    trigger: HTMLElement;
  };

  protected readonly running = new Map<string, number>();

  protected readonly toggled = new Map<string, boolean>();

  protected confirmTimer?: ReturnType<typeof setTimeout>;

  protected resultTimer?: ReturnType<typeof setTimeout>;

  protected outside?: (event: Event) => void;

  protected lastStatus = 'none';

  constructor(
    protected readonly host: CardActionsHost,
    protected readonly deps: CardActionsDeps,
  ) {}
}
