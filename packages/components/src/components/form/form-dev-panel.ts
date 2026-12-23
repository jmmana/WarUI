/**
 * A table of the fields of a war-form, for development. Nothing imports it, so
 * it ships only when a page does. It reads the form and never writes to it, and
 * sends nothing anywhere.
 */
import type { WarForm } from './war-form.js';
import type { WarFormRegistryEntry } from './form-option-types.js';

const HEADS = ['Path', 'Binding', 'Mode', 'Transforms', 'Unmount', 'State'];
/** Rows drawn at once; the rest come with scrolling. */
const ROWS = 100;
const ROW_HEIGHT = 28;

const getCells = (entry: WarFormRegistryEntry): string[] => [
  entry.path,
  entry.binding,
  entry.mode,
  entry.transforms.join(', '),
  entry.unmountPolicy,
  [entry.isDirty && 'dirty', entry.isTouched && 'touched', entry.error]
    .filter(Boolean)
    .join(', '),
];

export class WarFormDevPanel {
  readonly element: HTMLElement;
  readonly #body: HTMLTableSectionElement;
  readonly #filter: HTMLInputElement;
  readonly #dirty: HTMLInputElement;
  readonly #scroller: HTMLElement;
  readonly #stop: () => void;
  #marked: [HTMLElement, string][] = [];

  constructor(
    readonly form: WarForm,
    container: HTMLElement,
  ) {
    const document = container.ownerDocument;
    this.element = document.createElement('section');
    this.element.setAttribute('aria-label', 'Field registry');
    this.element.innerHTML = `<div><label>Filter by path <input type="search"></label>
      <label><input type="checkbox"> Only dirty fields</label>
      <button type="button">Close</button></div>
      <div style="max-block-size:18rem;overflow:auto" tabindex="0">
      <table style="inline-size:100%;border-collapse:collapse;text-align:start">
      <thead><tr>${HEADS.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead>
      <tbody></tbody></table></div>`;
    [this.#filter, this.#dirty] = [
      ...this.element.querySelectorAll('input'),
    ] as [HTMLInputElement, HTMLInputElement];
    this.#body = this.element.querySelector('tbody')!;
    this.#scroller = this.#body.closest('div')!;
    this.element.querySelector('button')!.onclick = () => this.destroy();
    this.element.onkeydown = (event) => {
      if (event.key === 'Escape') this.destroy();
    };
    this.#filter.oninput = this.#dirty.onchange = () => this.render();
    this.#scroller.onscroll = () => this.render();
    container.append(this.element);
    const render = () => this.render();
    this.#stop = form.subscribe(render);
    void form.getState().then(render, () => undefined);
  }

  render(): void {
    const text = this.#filter.value.toLowerCase();
    const found = this.form
      .getFieldRegistry()
      .filter(
        (entry) =>
          entry.path.toLowerCase().includes(text) &&
          (!this.#dirty.checked || entry.isDirty),
      );
    const last = Math.max(0, found.length - ROWS);
    const first = Math.min(
      Math.floor(this.#scroller.scrollTop / ROW_HEIGHT),
      last,
    );
    const document = this.element.ownerDocument;
    const createSpace = (rows: number) => {
      const space = document.createElement('tr');
      space.setAttribute('aria-hidden', 'true');
      space.style.blockSize = `${rows * ROW_HEIGHT}px`;
      return space;
    };
    this.#closeMarks();
    this.#body.replaceChildren(
      createSpace(first),
      ...found
        .slice(first, first + ROWS)
        .map((entry) => this.#createRow(entry)),
      createSpace(Math.max(0, found.length - first - ROWS)),
    );
  }

  #createRow(entry: WarFormRegistryEntry): HTMLElement {
    const document = this.element.ownerDocument;
    const row = document.createElement('tr');
    row.tabIndex = 0;
    row.style.blockSize = `${ROW_HEIGHT}px`;
    for (const text of getCells(entry)) {
      const cell = document.createElement('td');
      cell.textContent = text;
      row.append(cell);
    }
    row.onmouseenter = row.onfocus = () => this.#setMarks(entry.elements);
    row.onmouseleave = row.onblur = () => this.#closeMarks();
    return row;
  }

  /** A dashed outline: it shows without telling colors apart. */
  #setMarks(elements: readonly HTMLElement[]): void {
    this.#closeMarks();
    this.#marked = elements.map((element) => [element, element.style.outline]);
    for (const element of elements) element.style.outline = '3px dashed';
  }

  #closeMarks(): void {
    for (const [element, outline] of this.#marked)
      element.style.outline = outline;
    this.#marked = [];
  }

  destroy(): void {
    this.#closeMarks();
    this.#stop();
    this.element.remove();
  }
}
