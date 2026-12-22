/** What the view remembers and no application reads; some of it redraws on change. */
export class MapUi {
  #editingId = '';
  #message = '';
  #isPanelOpen = false;
  #badLinkId = '';
  /** True once the user works in the map: only then Tab adds a subtopic. */
  isArmed = false;
  /** Keys waiting for their code, each with the topic it was pressed on. */
  readonly queue: [string, KeyboardEvent][] = [];
  /** The last move of the focus, for the key that follows it. */
  pending: Promise<void> | undefined;

  constructor(private readonly redraw: () => void) {}

  /** The topic being renamed. */
  get editingId(): string {
    return this.#editingId;
  }

  set editingId(id: string) {
    if (id === this.#editingId) return;
    this.#editingId = id;
    this.redraw();
  }

  /** What screen readers are told last. */
  get message(): string {
    return this.#message;
  }

  set message(text: string) {
    if (text === this.#message) return;
    this.#message = text;
    this.redraw();
  }

  /** True while the details panel is shown. */
  get isPanelOpen(): boolean {
    return this.#isPanelOpen;
  }

  set isPanelOpen(open: boolean) {
    if (open === this.#isPanelOpen) return;
    this.#isPanelOpen = open;
    this.redraw();
  }

  /** The topic whose typed link was refused. */
  get badLinkId(): string {
    return this.#badLinkId;
  }

  set badLinkId(id: string) {
    if (id === this.#badLinkId) return;
    this.#badLinkId = id;
    this.redraw();
  }
}
