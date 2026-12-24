/** The methods of `war-property-grid`; they load its code on first use. */
import { featureModule, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type * as Grid from './features/grid.js';
import type {
  WarPropertyDescriptor,
  WarPropertyError,
  WarPropertyPath,
  WarPropertyResolvedDescriptor,
  WarPropertySetOptions,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Run<T> = (grid: typeof Grid, context: Grid.GridContext) => T;

/** What every public method needs; `war-property-grid` provides it. */
export abstract class PropertyGridApi extends WarElement {
  /** The object to edit. */
  declare value: object | undefined;
  /** Set when the code of the grid could not be downloaded. */
  declare protected hasFailed: boolean;
  /**
   * The grid's own copy of `defaultValue`, with the edits.
   * @ignore
   */
  declare heldValue: object | undefined;

  protected abstract createContext(): Grid.GridContext;

  /** Loads the grid code; a failure shows the retry message. */
  protected async loadGrid(): Promise<typeof Grid | undefined> {
    this.hasFailed = false;
    const grid = await loadFeature<typeof Grid>(this, 'grid');
    this.hasFailed = !grid;
    return grid;
  }

  /** Runs now when the code is here, so that `transaction` sees each write. */
  async #handle<T>(
    run: Run<T>,
    fallback: NoInfer<Awaited<T>>,
  ): Promise<Awaited<T>> {
    const grid =
      featureModule<typeof Grid>(this, 'grid') ?? (await this.loadGrid());
    return grid ? await run(grid, this.createContext()) : fallback;
  }

  /** Reads from the grid code; before it is there, `fallback`. */
  #getFromGrid<T>(
    read: (grid: typeof Grid, host: WarPropertyGrid) => T,
    fallback: T,
  ) {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid ? read(grid, this as unknown as WarPropertyGrid) : fallback;
  }

  /** Another name for `value`. */
  get selectedObject(): object | undefined {
    return this.value;
  }

  set selectedObject(value: object | undefined) {
    this.value = value;
  }

  expandCategory(category: string): Promise<void> {
    return this.#handle(
      (grid, c) => grid.setCategory(c, category, true),
      undefined,
    );
  }

  collapseCategory(category: string): Promise<void> {
    return this.#handle(
      (grid, c) => grid.setCategory(c, category, false),
      undefined,
    );
  }

  setDescriptors(descriptors: WarPropertyGrid['descriptors']): Promise<void> {
    return this.#handle((g, c) => g.setDescriptors(c, descriptors), undefined);
  }

  /** Changes fields of one descriptor; `null` clears a field. */
  patchDescriptor(key: string, partial: object): Promise<void> {
    return this.#handle((g, c) => g.applyPatch(c, key, partial), undefined);
  }

  addDescriptor(key: string, value: WarPropertyDescriptor): Promise<void> {
    return this.#handle((g, c) => g.applyAddition(c, key, value), undefined);
  }

  removeDescriptor(key: string): Promise<void> {
    return this.#handle((g, c) => g.applyDescriptorRemoval(c, key), undefined);
  }

  /** Holds the descriptor changes until `endUpdate` applies them as one. */
  beginUpdate(): Promise<void> {
    return this.#handle((g, c) => g.openUpdate(c), undefined);
  }

  endUpdate(): Promise<void> {
    return this.#handle((g, c) => g.closeUpdate(c), undefined);
  }

  /** `reset` of one property. */
  resetProperty(path: string | WarPropertyPath): Promise<boolean> {
    return this.reset(path);
  }

  /** `reset` of every property. */
  resetAll(): Promise<boolean> {
    return this.reset();
  }

  /** True when a value differs from the clean copy. */
  get isDirty(): boolean {
    return this.#getFromGrid((grid, host) => grid.isDirty(host), false);
  }

  /** True when edits wait for `apply()`. */
  get hasPendingChanges(): boolean {
    return this.#getFromGrid(
      (grid, host) => grid.getPendingCount(host) > 0,
      false,
    );
  }

  get canUndo(): boolean {
    return this.#getFromGrid((grid, host) => grid.hasStep(host, 'undo'), false);
  }

  get canRedo(): boolean {
    return this.#getFromGrid((grid, host) => grid.hasStep(host, 'redo'), false);
  }

  /** A descriptor per row, as plain data; empty until the grid has drawn. */
  getResolvedDescriptors(): WarPropertyResolvedDescriptor[] {
    return this.#getFromGrid(
      (grid, host) => grid.getResolvedDescriptors(host),
      [],
    );
  }

  /** The paths that differ from the clean copy. */
  getDirtyPaths(): (string | symbol)[][] {
    return this.#getFromGrid((grid, host) => grid.getDirtyPaths(host), []);
  }

  /** The differences as paths, an RFC 6902 patch or a merge patch. */
  getDiff(format?: 'paths' | 'jsonPatch' | 'mergePatch'): unknown {
    return this.#getFromGrid(
      (grid, host) => grid.getDiff(host, format),
      undefined,
    );
  }

  /** Takes the values as they are now as the clean ones. */
  markClean(): void {
    this.#getFromGrid((grid, host) => grid.updateBaseline(host), undefined);
  }

  /** Sorts again, for a comparator that reads something that changed. */
  refreshSort(): void {
    this.requestUpdate();
  }

  /** Reads again what changed outside: everything, or one subtree. */
  refresh(path?: string | WarPropertyPath): void {
    void this.#handle(
      (grid, c) => grid.updateFromSource(c.host, path),
      undefined,
    );
  }

  /** Works out every computed row again. */
  recomputeAll(): void {
    this.refresh();
  }

  /** Loads a lazy value again, such as after a failure. */
  retryLoad(path: string | WarPropertyPath): void {
    void this.#handle((grid, c) => grid.loadAgain(c.host, path), undefined);
  }

  /** Takes a new schema; one that cannot be read leaves the rules as they are. */
  setSchema(schema: unknown): Promise<boolean> {
    return this.#handle((grid, c) => grid.applySchema(c.host, schema), false);
  }

  /** The failing properties of each selected object. */
  getErrorsByObject(): {
    index: number;
    errors: Record<string, string>;
  }[] {
    return this.#getFromGrid(
      (grid) => grid.getObjectErrorList(this.createContext()),
      [],
    );
  }

  /** Asks again the `descriptorProviders` that failed. */
  retryDescriptorLoad(): void {
    void this.#handle((grid, c) => grid.loadFailedProviders(c.host), undefined);
  }

  /** Focuses the row a circular reference points to. */
  navigateToRef(path: string | WarPropertyPath): Promise<boolean> {
    return this.focusProperty(path);
  }

  /** Writes what waits in the `manual` commit mode, as one change. */
  apply(): Promise<boolean> {
    return this.#handle((grid, c) => grid.applyPending(c), false);
  }

  /** Forgets what waits in the `manual` commit mode. */
  discard(): void {
    void this.#handle((grid, c) => grid.applyDiscard(c), undefined);
  }

  /** Runs `run`; its writes are one change, one undo step, or nothing. */
  transaction(run: () => unknown): Promise<boolean> {
    return this.#handle((grid, c) => grid.applyTransaction(c, run), false);
  }

  /** The edited object, with every committed change. */
  getValue(): object | undefined {
    return this.value ?? this.heldValue;
  }

  /** The value at a path; undefined until the grid has drawn. */
  getProperty(path: string | WarPropertyPath): unknown {
    return featureModule<typeof Grid>(this, 'grid')?.getProperty(
      this as unknown as WarPropertyGrid,
      path,
    );
  }

  /** Writes one value; rejects a path whose objects do not exist. */
  setProperty(
    path: string | WarPropertyPath,
    value: unknown,
    options?: WarPropertySetOptions,
  ): Promise<boolean> {
    return this.#handle(
      (grid, context) =>
        grid.setProperty(context, path, value, options?.createMissing),
      false,
    );
  }

  /** Writes one value, as `war-change` with source `api`. */
  setValue(path: string | WarPropertyPath, value: unknown): Promise<boolean> {
    return this.#handle((grid, c) => grid.setValue(c, path, value), false);
  }

  /** Restores the default (or given) value of one property, or of all. */
  reset(path?: string | WarPropertyPath): Promise<boolean> {
    return this.#handle((grid, c) => grid.applyReset(c, path), false);
  }

  /** Takes back the last change. */
  undo(): Promise<boolean> {
    return this.#handle((grid, c) => grid.applyStep(c, 'undo'), false);
  }

  /** Applies again the last change that was taken back. */
  redo(): Promise<boolean> {
    return this.#handle((grid, c) => grid.applyStep(c, 'redo'), false);
  }

  /** Every invalid property, also the collapsed ones. */
  validate(): Promise<WarPropertyError[]> {
    return this.#handle((grid, c) => grid.getErrors(c), []);
  }

  /** Opens the way to a property and focuses its row. */
  focusProperty(path: string | WarPropertyPath): Promise<boolean> {
    return this.#handle((grid, c) => grid.focusProperty(c, path), false);
  }

  /** Opens the way to a property, leaving the focus where it is. */
  expandToPath(path: string | WarPropertyPath): Promise<boolean> {
    return this.#handle(
      async (grid, c) => (await grid.openToPath(c, path)) !== undefined,
      false,
    );
  }

  /** Opens every category, object and array. */
  expandAll(): Promise<void> {
    return this.#handle((grid, c) => grid.setAllExpanded(c, true), undefined);
  }

  /** Closes every category, object and array. */
  collapseAll(): Promise<void> {
    return this.#handle((grid, c) => grid.setAllExpanded(c, false), undefined);
  }
}
