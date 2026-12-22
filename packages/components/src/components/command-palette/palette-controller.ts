import type { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import type { WarFeatureController } from '../../base/features.js';
import { OverlayController } from '../../controllers/overlay/overlay-controller.js';
import type {
  WarCommandItem,
  WarCommandProvider,
} from './command-palette-types.js';
import { handlePaletteKeydown } from './palette-keyboard.js';
import {
  createProviderSource,
  getGroups,
  getMatchingItems,
  type PaletteSearchState,
} from './palette-search.js';
import { handleSelection } from './palette-select.js';
import type { WarCommandPalette } from './war-command-palette.js';

/** Search, active result and modal layer of one open palette. */
export class PaletteController implements WarFeatureController {
  groups: [string, WarCommandItem[]][] = [];
  /** The items in the order they are shown. */
  results: WarCommandItem[] = [];
  state: PaletteSearchState = 'ready';
  active = 0;
  readonly #overlay: OverlayController;
  #source: AsyncSource<WarCommandItem> | undefined;
  #provider: WarCommandProvider | null = null;
  #isSearching = false;
  #input: HTMLInputElement | undefined;

  constructor(readonly host: WarCommandPalette) {
    this.#overlay = new OverlayController(host, {
      mode: 'modal',
      position: false,
      anchor: () => host,
      panel: () => this.#getDialog() ?? undefined,
    });
  }

  hostDisconnected(): void {
    this.#closeSearch();
  }

  updated(changed: Map<PropertyKey, unknown>): void {
    const dialog = this.#getDialog();
    if (!this.host.open || !dialog?.open) return this.#closeSearch();
    this.#setListeners(dialog);
    this.#overlay.open();
    const isStale =
      !this.#isSearching || changed.has('items') || changed.has('provider');
    if (isStale) this.#createSearch();
    this.#syncActive();
  }

  /** Looks again for what the search box holds. */
  search(isComposing = false): void {
    const query = this.#input!.value;
    if (this.#source) this.#source.input(query, isComposing);
    else this.#setResults(getMatchingItems(this.host.items ?? [], query));
  }

  /** Runs the failed search again. */
  retry(): void {
    this.#source?.retry();
    this.#input?.focus();
  }

  /** Makes one result the active one. */
  setActive(index: number): void {
    if (index === this.active) return;
    this.active = index;
    this.host.requestUpdate();
  }

  /** Chooses a result. */
  select(index: number): void {
    const item = this.results[index];
    const dialog = this.#getDialog();
    if (item && dialog)
      handleSelection(this.host, dialog, item, this.#input!.value);
  }

  /** Closes for a click that started and ended on the backdrop. */
  closeFromOutside(): void {
    this.#overlay.close('outside-pointer');
  }

  #getDialog(): HTMLDialogElement | null {
    return this.host.renderRoot.querySelector('dialog');
  }

  /** Listens to the search box and the backdrop, once. */
  #setListeners(dialog: HTMLDialogElement): void {
    if (this.#input) return;
    const input = dialog.querySelector('input')!;
    this.#input = input;
    input.addEventListener('input', (event) => this.search(event.isComposing));
    input.addEventListener('compositionend', () => this.search());
    input.addEventListener('keydown', (event) =>
      handlePaletteKeydown(this, event),
    );
    let isPressedOutside = false;
    dialog.addEventListener('pointerdown', (event) => {
      isPressedOutside = event.target === dialog;
    });
    dialog.addEventListener('click', (event) => {
      if (isPressedOutside && event.target === dialog) this.closeFromOutside();
      isPressedOutside = false;
    });
  }

  /** Begins a search for the current text, without waiting. */
  #createSearch(): void {
    const provider = this.host.provider;
    if (provider !== this.#provider) this.#closeSource();
    this.#isSearching = true;
    this.#provider = provider;
    if (provider && !this.#source) {
      const source = createProviderSource(provider);
      source.subscribe(() => this.#setResults(source.results, source.state));
      this.#source = source;
      source.input(this.#input!.value);
      this.state = 'loading';
      source.flushPending();
    } else this.search();
  }

  #closeSource(): void {
    this.#source?.dispose();
    this.#source = undefined;
  }

  /** Forgets the results of a closed palette and aborts its request. */
  #closeSearch(): void {
    if (!this.#isSearching) return;
    this.#isSearching = false;
    this.#closeSource();
    this.#provider = null;
    this.#setResults([]);
  }

  #setResults(items: readonly WarCommandItem[], state = 'ready'): void {
    this.state =
      state === 'loading' || state === 'error' ? state : ('ready' as const);
    this.groups = getGroups(this.state === 'error' ? [] : items);
    this.results = this.groups.flatMap(([, members]) => members);
    this.active = 0;
    this.host.requestUpdate();
  }

  /** Points the search box at the active result and keeps it in view. */
  #syncActive(): void {
    const option = this.host.renderRoot.querySelector(`#option-${this.active}`);
    this.#input!.setAttribute('aria-expanded', String(this.results.length > 0));
    if (!option) this.#input!.removeAttribute('aria-activedescendant');
    else {
      this.#input!.setAttribute('aria-activedescendant', option.id);
      option.scrollIntoView?.({ block: 'nearest' });
    }
  }
}
