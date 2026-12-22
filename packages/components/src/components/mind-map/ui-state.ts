/** What the view remembers and no application reads: it redraws on change. */
export class MapUi {
  #editingId = '';
  #message = '';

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
}
