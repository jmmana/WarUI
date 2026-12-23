/** The methods of `war-property-grid`; they load its code on first use. */
import { featureModule, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type * as Grid from './features/grid.js';
import type {
  WarPropertyError,
  WarPropertyPath,
  WarPropertySetOptions,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Run<T> = (grid: typeof Grid, context: Grid.GridContext) => T;

/** What every public method needs; `war-property-grid` provides it. */
export abstract class PropertyGridApi extends WarElement {
  /** The object to edit. */
  declare value: object | undefined;
  /** Set when the code of the grid could not be downloaded. */
  protected declare hasFailed: boolean;
  /**
   * The grid's own copy of `defaultValue`, with the edits.
   * @ignore
   */
  heldValue: object | undefined = undefined;

  protected abstract createContext(): Grid.GridContext;

  /** Loads the grid code; a failure shows the retry message. */
  protected async loadGrid(): Promise<typeof Grid | undefined> {
    this.hasFailed = false;
    const grid = await loadFeature<typeof Grid>(this, 'grid');
    this.hasFailed = !grid;
    return grid;
  }

  async #run<T>(run: Run<T>, fallback: Awaited<T>): Promise<Awaited<T>> {
    const grid = await this.loadGrid();
    return grid ? await run(grid, this.createContext()) : fallback;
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
    return this.#run(
      (grid, context) =>
        grid.setProperty(context, path, value, options?.createMissing),
      false,
    );
  }

  /** Writes one value, as `war-change` with source `api`. */
  setValue(
    path: string | WarPropertyPath,
    value: unknown,
  ): Promise<boolean> {
    return this.#run((grid, c) => grid.setValue(c, path, value), false);
  }

  /** Restores the default (or given) value of one property, or of all. */
  reset(path?: string | WarPropertyPath): Promise<boolean> {
    return this.#run((grid, c) => grid.applyReset(c, path), false);
  }

  /** Takes back the last change. */
  undo(): Promise<boolean> {
    return this.#run((grid, c) => grid.applyStep(c, 'undo'), false);
  }

  /** Applies again the last change that was taken back. */
  redo(): Promise<boolean> {
    return this.#run((grid, c) => grid.applyStep(c, 'redo'), false);
  }

  /** Every invalid property, also the collapsed ones. */
  validate(): Promise<WarPropertyError[]> {
    return this.#run((grid, c) => grid.getErrors(c), []);
  }

  /** Opens the way to a property and focuses its row. */
  focusProperty(path: string | WarPropertyPath): Promise<boolean> {
    return this.#run((grid, c) => grid.focusProperty(c, path), false);
  }

  /** Opens the way to a property, leaving the focus where it is. */
  expandToPath(path: string | WarPropertyPath): Promise<boolean> {
    return this.#run(
      async (grid, c) => (await grid.expandToPath(c, path)) !== undefined,
      false,
    );
  }

  /** Opens every category, object and array. */
  expandAll(): Promise<void> {
    return this.#run((grid, c) => grid.setAllExpanded(c, true), undefined);
  }

  /** Closes every category, object and array. */
  collapseAll(): Promise<void> {
    return this.#run((grid, c) => grid.setAllExpanded(c, false), undefined);
  }
}
