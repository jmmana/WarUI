/** The methods of `war-property-grid`; they load its code on first use. */
import type {
  WarPropertyCategoryReset,
  WarPropertyChangesOptions,
  WarPropertyModifiedFilter,
  WarPropertyResetAll,
  WarPropertyResetOne,
  WarPropertyResetResult,
  WarPropertySummaryEntry,
} from './reset-types.js';
import { featureModule, loadFeature } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type * as Grid from './features/grid.js';
import { applyForwarding } from './forwarding.js';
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
  /** @ignore The grid's own copy of `defaultValue`, with the edits. */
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
  protected async handle<T>(
    run: Run<T>,
    fallback: NoInfer<Awaited<T>>,
  ): Promise<Awaited<T>> {
    const grid =
      featureModule<typeof Grid>(this, 'grid') ?? (await this.loadGrid());
    return grid ? await run(grid, this.createContext()) : fallback;
  }

  /** Reads from the grid code; before it is there, `fallback`. */
  protected getFromGrid<T>(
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

  abstract expandCategory(category: string): Promise<void>;

  abstract collapseCategory(category: string): Promise<void>;

  abstract setDescriptors(
    descriptors: WarPropertyGrid['descriptors'],
  ): Promise<void>;

  /** Changes fields of one descriptor; `null` clears a field. */
  abstract patchDescriptor(key: string, partial: object): Promise<void>;

  abstract addDescriptor(
    key: string,
    value: WarPropertyDescriptor,
  ): Promise<void>;

  abstract removeDescriptor(key: string): Promise<void>;

  /** Holds the descriptor changes until `endUpdate` applies them as one. */
  abstract beginUpdate(): Promise<void>;

  abstract endUpdate(): Promise<void>;

  /** `reset` of one property. */
  resetProperty(path: string | WarPropertyPath): Promise<boolean> {
    return this.reset(path);
  }

  /** `reset` of every property as one step; `confirm` asks first. */
  abstract resetAll(options?: WarPropertyResetAll): Promise<boolean>;

  /** `reset` of one category, as one step; `target` is `default` unset. */
  abstract resetCategory(
    category: string,
    options?: WarPropertyCategoryReset,
  ): Promise<boolean>;

  /** Shows only changed rows; the same mode again drops the rows kept. */
  abstract setModifiedFilter(mode: WarPropertyModifiedFilter): Promise<void>;

  /** True when a value differs from the clean copy. */
  get isDirty(): boolean {
    return this.getFromGrid((grid, host) => grid.isDirty(host), false);
  }

  /** True when edits wait for `apply()`. */
  get hasPendingChanges(): boolean {
    return this.getFromGrid(
      (grid, host) => grid.getPendingCount(host) > 0,
      false,
    );
  }

  get canUndo(): boolean {
    return this.getFromGrid((grid, host) => grid.hasStep(host, 'undo'), false);
  }

  get canRedo(): boolean {
    return this.getFromGrid((grid, host) => grid.hasStep(host, 'redo'), false);
  }

  /** A descriptor per row, as plain data; empty until the grid has drawn. */
  abstract getResolvedDescriptors(): WarPropertyResolvedDescriptor[];

  /** The paths that differ from the clean copy, sorted. */
  abstract getDirtyPaths(options?: {
    readonly includeAncestors?: boolean;
  }): (string | symbol)[][];
  /** The same as dot text, `lines[0].name`. */
  abstract getDirtyPaths(options: {
    readonly format: 'dot';
    readonly includeAncestors?: boolean;
  }): string[];
  abstract getDirtyPaths(options: {
    readonly perObject: true;
    readonly format?: 'dot';
  }): (string | symbol)[][][] | string[][];

  /** The paths of the rows away from their declared default, sorted. */
  abstract getNonDefaultPaths(): (string | symbol)[][];
  abstract getNonDefaultPaths(options: { readonly format: 'dot' }): string[];

  /** A copy of the declared default; undefined without one. */
  abstract getDefaultValue(path: string | WarPropertyPath): unknown;

  /** True when the property declares a default, also an `undefined` one. */
  abstract hasDefault(path: string | WarPropertyPath): boolean;

  /** True when the value is not the declared default. */
  abstract isNonDefault(
    path: string | WarPropertyPath,
    options?: { readonly mode?: 'any' | 'all' },
  ): boolean;

  /** A copy of the value the property had when the data was bound. */
  abstract getOriginalValue(path: string | WarPropertyPath): unknown;

  /** True when the value differs from the original, or was marked. */
  abstract isPathDirty(path: string | WarPropertyPath): boolean;

  /** The values as they are now are the saved ones: all, or those paths. */
  abstract acceptChanges(paths?: readonly (string | WarPropertyPath)[]): void;

  /** Makes the property count as dirty, even when it equals the original. */
  abstract markDirty(path: string | WarPropertyPath): void;

  /**
   * What changed: a sparse object, an RFC 6902 patch or a list, against
   * original or default values. In the `object` format `null` removes
   * the key: a value that really is `null` needs `jsonPatch`.
   */
  abstract getChanges(options?: WarPropertyChangesOptions): unknown;

  /** Only the values away from their default, to save as preferences. */
  abstract getNonDefaultValues(): Record<string, unknown>;

  /** Applies a patch as one step; false, and nothing changes, if it fails. */
  abstract applyPatch(patch: unknown): Promise<boolean>;

  /** True when the key is in the object, even at its default. */
  abstract isExplicitlySet(path: string | WarPropertyPath): boolean;

  /** Every pending change, in row order; see `diffAgainst`. */
  abstract getChangeSummary(): readonly WarPropertySummaryEntry[] | undefined;
  /** What the last reset wrote, left out and could not write. */
  abstract getResetResult(): WarPropertyResetResult | undefined;

  /** Computes every computed default again, after outside data changed. */
  abstract refreshDefaults(): void;

  /** The differences as paths, an RFC 6902 patch or a merge patch. */
  abstract getDiff(format?: 'paths' | 'jsonPatch' | 'mergePatch'): unknown;

  /** Takes the values as they are now as the clean ones. */
  abstract markClean(): void;

  /** Reads again what changed outside: everything, or one subtree. */
  abstract refresh(path?: string | WarPropertyPath): void;

  /** Works out every computed row again. */
  recomputeAll(): void {
    this.refresh();
  }

  /** Loads a lazy value again, such as after a failure. */
  abstract retryLoad(path: string | WarPropertyPath): void;

  /** Takes a new schema; one that cannot be read leaves the rules as they are. */
  abstract setSchema(schema: unknown): Promise<boolean>;

  /** The failing properties of each selected object. */
  getErrorsByObject(): {
    index: number;
    errors: Record<string, string>;
  }[] {
    return this.getFromGrid(
      (grid) => grid.getObjectErrorList(this.createContext()),
      [],
    );
  }

  /** Asks again the `descriptorProviders` that failed. */
  abstract retryDescriptorLoad(): void;

  /** Focuses the row a circular reference points to. */
  navigateToRef(path: string | WarPropertyPath): Promise<boolean> {
    return this.focusProperty(path);
  }

  /** Writes what waits in the `manual` commit mode, as one change. */
  abstract apply(): Promise<boolean>;

  /** Forgets what waits in the `manual` commit mode. */
  abstract discard(): void;

  /** The edited object, with every committed change. */
  getValue(): object | undefined {
    return this.value ?? this.heldValue;
  }

  /** The value at a path; undefined until the grid has drawn. */
  abstract getProperty(path: string | WarPropertyPath): unknown;

  /** Writes one value; rejects a path whose objects do not exist. */
  abstract setProperty(
    path: string | WarPropertyPath,
    value: unknown,
    options?: WarPropertySetOptions,
  ): Promise<boolean>;

  /** `war-change`, source `api`; undoable with `record` or in a transaction. */
  abstract setValue(
    path: string | WarPropertyPath,
    value: unknown,
    options?: { readonly record?: boolean },
  ): Promise<boolean>;

  /** Restores the default (or given) value of one property, or of all. */
  abstract reset(path?: string | WarPropertyPath): Promise<boolean>;

  /** To the declared default; `deep` also resets an object without one. */
  abstract resetToDefault(
    path: string | WarPropertyPath,
    options?: WarPropertyResetOne,
  ): Promise<boolean>;

  /** Puts back the value the property had when the data was bound. */
  abstract revertToOriginal(path: string | WarPropertyPath): Promise<boolean>;

  /** Every invalid property, also the collapsed ones. */
  abstract validate(): Promise<WarPropertyError[]>;

  /** Opens the way to a property and focuses its row. */
  abstract focusProperty(path: string | WarPropertyPath): Promise<boolean>;

  /** Opens the way to a property, leaving the focus where it is. */
  abstract expandToPath(path: string | WarPropertyPath): Promise<boolean>;

  /** Opens every category, object and array. */
  abstract expandAll(): Promise<void>;

  /** Closes every category, object and array. */
  abstract collapseAll(): Promise<void>;
}

applyForwarding(PropertyGridApi.prototype);
