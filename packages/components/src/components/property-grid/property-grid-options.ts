/** The data options of `war-property-grid`: binding, commits and history. */
import type { PropertyDeclarations } from 'lit';
import { PropertyGridRestoreOptions } from './property-grid-restore-options.js';
import type { WarPropertySorting } from './sort-types.js';
import type {
  WarPropertyChangeDecision,
  WarPropertyProposedChange,
  ChangeRecord,
  WarPropertyCollectionOptions,
  WarPropertyDescriptor,
  WarPropertyDescriptors,
  WarPropertyDescriptorSource,
  WarPropertyMergeStrategy,
  WarPropertySchemaOptions,
  WarPropertyComputed,
  WarPropertyConflict,
  WarPropertyDiagnostic,
  WarPropertyDiagnosticsOptions,
  WarPropertyStore,
  ProposedChange,
  WarPropertyArrayChange,
  WarPropertyArrayOptions,
  WarPropertyBindingMode,
  WarPropertyCategoryOrder,
  WarPropertyDiscovery,
  WarPropertySortMode,
  WarPropertyHistoryOptions,
  WarPropertyHistoryState,
  WarPropertyInferenceRules,
  WarPropertyParseError,
} from './property-grid-types.js';

/** Reactive options that only the lazy code reads. */
export abstract class PropertyGridOptions extends PropertyGridRestoreOptions {
  static override properties: PropertyDeclarations = {
    // Read by the lazy code only; no attribute. These three load it; the rest
    // become reactive when it arrives (`lazy-options.ts`).
    ...Object.fromEntries(
      'defaultValue targets store'
        .split(' ')
        .map((name) => [name, { attribute: false }]),
    ),
    controlled: { type: Boolean },
    bindingMode: { type: String, attribute: 'binding-mode' },
    pathSyntax: { type: String, attribute: 'path-syntax' },
    writeVia: { type: String, attribute: 'write-via' },
    emitMode: { type: String, attribute: 'emit-mode' },
    commitMode: { type: String, attribute: 'commit-mode' },
    commitDebounceMs: { type: Number, attribute: 'commit-debounce-ms' },
    rejectMode: { type: String, attribute: 'reject-mode' },
    multiMode: { type: String, attribute: 'multi-mode' },
    mixedValueDisplay: { type: String, attribute: 'mixed-value-display' },
    createMissing: { type: Boolean, attribute: 'create-missing' },
  };

  /**
   * The object to edit when the grid keeps its own copy (uncontrolled). Read
   * once: later changes do not reset the grid.
   */
  declare defaultValue: object | undefined;
  /**
   * Receives the next root value (or an updater, see `emitMode`) and the
   * change record. With `value`, it makes the grid controlled.
   * @ignore
   */
  declare onValueChange:
    | ((
        value: never,
        record: ChangeRecord,
        records: readonly ChangeRecord[],
      ) => void)
    | undefined;
  /**
   * Receives each change record, before `onValueChange`.
   * @ignore
   */
  declare onPropertyChange: ((record: ChangeRecord) => void) | undefined;
  /**
   * The host owns `value`: the grid only proposes changes, in
   * `war-value-change`, and shows what `value` holds.
   */
  declare controlled: boolean;
  declare bindingMode: WarPropertyBindingMode;
  /** How text paths are read: `a.b[0]` or the JSON Pointer `/a/b/0`. */
  declare pathSyntax: 'dot' | 'jsonPointer';
  /** Which keys become rows. */
  declare discovery: WarPropertyDiscovery | undefined;
  /** `defineProperty` writes data properties without calling inherited setters. */
  declare writeVia: 'setter' | 'defineProperty';
  /** What `onValueChange` receives: the next value or `(previous) => next`. */
  declare emitMode: 'value' | 'updater';
  declare arrays: WarPropertyArrayOptions | undefined;
  /** @ignore */
  declare onArrayChange: ((change: WarPropertyArrayChange) => void) | undefined;
  /** When an edit is written: while typing, on commit, or on `apply()`. */
  declare commitMode: 'input' | 'commit' | 'manual';
  /** Pause after typing before an `input` commit. */
  declare commitDebounceMs: number;
  /** @ignore */
  declare onPendingChange: ((pending: boolean) => void) | undefined;
  /** @ignore */
  declare onParseError: ((error: WarPropertyParseError) => void) | undefined;
  /**
   * Accepts, rejects or replaces a change before it is written; may answer
   * later, with a promise.
   */
  declare beforeChange:
    | ((
        change: WarPropertyProposedChange,
      ) => WarPropertyChangeDecision | PromiseLike<WarPropertyChangeDecision>)
    | undefined;
  /** @ignore */
  declare onChangeRejected:
    ((change: ProposedChange, reason: string) => void) | undefined;
  /** What the editor shows after a rejection. */
  declare rejectMode: 'revert' | 'keepEditing';
  /** @ignore */
  declare onDirtyChange: ((dirty: boolean) => void) | undefined;
  declare history: boolean | WarPropertyHistoryOptions | undefined;
  /** @ignore */
  declare onHistoryChange:
    ((state: WarPropertyHistoryState) => void) | undefined;
  /** The objects edited at once; like `objects`, and wins over it. */
  declare targets: readonly object[] | undefined;
  /** With several objects: the properties they all have, or all of them. */
  declare multiMode: 'intersection' | 'union';
  /** What an editor shows for differing values. */
  declare mixedValueDisplay: string | undefined;
  /** With `union`, lets a write create the property where it is missing. */
  declare createMissing: boolean;

  declare computed: readonly WarPropertyComputed[] | undefined;
  /** Says the new values of the computed rows after a change. */
  declare announceComputed: boolean;
  /** `none` and `interval` keep what was read until `refresh()` or the tick. */
  declare autoRefresh: 'none' | 'reference' | 'interval';
  declare refreshIntervalMs: number;
  /** What happens when the value being typed changes outside. */
  declare conflictPolicy: 'keepEdit' | 'takeExternal' | 'prompt';
  /** @ignore */
  declare onConflict: ((conflict: WarPropertyConflict) => void) | undefined;
  declare store: WarPropertyStore | undefined;
  /** Path from the store root to the part the grid shows. */
  declare selector: string | readonly (string | number)[] | undefined;
  /** Names this grid in the records and in `store.update`. */
  declare changeOrigin: string | undefined;
  /**
   * `passthrough` reads and writes the proxy: at most 6 `get` calls per
   * property each time the grid draws. `snapshot` reads each value once, then
   * 1 per draw (the form value), and writes through `set`.
   */
  declare proxyMode: 'passthrough' | 'snapshot' | undefined;
  /** The plain object behind a reactive one, for the clean copy. */
  declare toRaw: ((object: object) => object) | undefined;
  /** `proxy`: the owner of the proxy asks for the next draw. */
  declare notifyVia: 'grid' | 'proxy';
  declare collections: WarPropertyCollectionOptions | undefined;
  /** Limit for a `load`; 0 is none. */
  declare loadTimeoutMs: number;
  /** @ignore */
  declare onLoadError:
    | ((failure: { path: readonly string[]; error: unknown }) => void)
    | undefined;
  /** A link to the repeated row, an error, or followed down to `maxDepth`. */
  declare cycles: 'link' | 'error' | 'expandLimit';
  declare maxDepth: number;
  /** @ignore */
  declare onCycleDetected:
    | ((cycle: { path: readonly string[]; ref: readonly string[] }) => void)
    | undefined;
  declare diagnostics: WarPropertyDiagnosticsOptions | undefined;
  /** @ignore */
  declare onDiagnostic:
    ((diagnostic: WarPropertyDiagnostic) => void) | undefined;

  /** Off shows one flat list. Default true. */
  declare groupByCategory: boolean | undefined;
  /** Heading for the properties without a category. */
  declare defaultCategory: string | undefined;
  declare categoryOrder: WarPropertyCategoryOrder | undefined;
  /** How rows are ordered inside their category. Default `order`. */
  declare sortMode: WarPropertySortMode | undefined;
  /** Direction, comparators and collation of the order. */
  declare sorting: WarPropertySorting | undefined;
  /** Only the rows in view are drawn, all of one height. */
  declare virtualization: boolean | undefined;
  /** The dot path of the selected property. */
  declare selectedProperty: string | undefined;
  /** Shows the hidden rows, dimmed, for debugging. */
  declare showHiddenProperties: boolean | undefined;
  /** With a list of descriptors: also rows for the keys it does not name. */
  declare inferDescriptors: boolean | undefined;
  /** How many levels of nested objects and arrays open. */
  declare inferenceDepth: number | undefined;
  declare inferenceRules: WarPropertyInferenceRules | undefined;
  /**
   * `false` hides the marks of changed rows; `true` marks only what differs
   * from a `defaultValue`.
   */
  declare showModifiedIndicator: boolean | undefined;
  /** Bold labels for values away from their default, instead of changed rows. */
  declare highlightNonDefault: boolean | undefined;
  /** `false` hides the dirty marks of rows. */
  declare trackDirty: boolean | undefined;
  /** `block` (the default) keeps an invalid value out of the object. */
  declare invalidCommitPolicy: 'block' | 'allowAndFlag' | undefined;
  /** `false` takes the description panel away; so does `hideDescription`. */
  declare showHelpPanel: boolean | undefined;
  declare helpPanelPosition: 'bottom' | 'right' | undefined;
  /** Draws a description instead of the built-in formats. */
  declare descriptionRenderer:
    | ((description: string, descriptor: WarPropertyDescriptor) => unknown)
    | undefined;
  /** Shows the description of a row in a tooltip. */
  declare showDescriptionTooltips: boolean | undefined;
  /** Merged, field by field, over the descriptor of each key. */
  declare descriptorOverrides: WarPropertyDescriptors | undefined;
  /** Reads this source only; without it, all of them are merged. */
  declare descriptorSource: 'explicit' | 'decorators' | 'schema' | undefined;
  /** The sources that are read. */
  declare descriptorSources: readonly WarPropertyDescriptorSource[] | undefined;
  /**
   * Functions that load descriptors; they are asked again for a new object.
   * `descriptors` wins over what they answer.
   */
  declare descriptorProviders:
    | readonly ((
        signal: AbortSignal,
        object: object | undefined,
      ) => PromiseLike<WarPropertyDescriptors>)[]
    | undefined;
  /** Uses each answer as it arrives, not all of them at the end. */
  declare progressiveDescriptors: boolean | undefined;
  /** What is shown while the providers have not answered. */
  declare loadingTemplate: (() => unknown) | undefined;
  /**
   * With several objects, when a row says it is invalid: `any-fails` (the
   * default) or `all-fail`.
   */
  declare multiObjectAggregation: 'any-fails' | 'all-fail' | undefined;
  /**
   * With several objects, `block` (the default) writes nothing when one refuses
   * the value; `valid-only` writes to the others.
   */
  declare multiObjectCommitPolicy: 'block' | 'valid-only' | undefined;
  /** Texts of your own for the rules of `schema`, by keyword. */
  declare schemaMessageOverrides: Readonly<Record<string, string>> | undefined;
  /** Highest first: `explicit`, `decorators`, `schema`, `inferred`. */
  declare sourcePrecedence: readonly WarPropertyDescriptorSource[] | undefined;
  declare mergeStrategy: WarPropertyMergeStrategy | undefined;
  /** `false` reads only the decorators of the class itself. */
  declare inheritMetadata: boolean | undefined;
  /** `meta` of several sources: `deep` (the default) or `override`. */
  declare metaMergeStrategy: 'deep' | 'override' | undefined;
  /** `intersect` keeps the strictest limits of all sources. */
  declare mergeFieldStrategies:
    { readonly constraints?: 'override' | 'intersect' } | undefined;
  /** A JSON Schema of the edited object. */
  declare schema: unknown;
  declare schemaOptions: WarPropertySchemaOptions | undefined;
  declare schemaKeywordMapping: WarPropertySchemaOptions['keywordMapping'];
  /** `warning` (the default) leaves out `info`; `off` tells nothing. */
  declare diagnosticsLevel: 'off' | 'error' | 'warning' | 'info' | undefined;
  declare showDiagnosticsOverlay: boolean | undefined;
  /** Throws on the first error instead of drawing the rows. */
  declare strictDescriptors: boolean | undefined;
  /** Turns `labelKey` and the other keys into text. */
  declare translateText:
    | ((key: string, params: object, context: object) => string | undefined)
    | undefined;
  /** The language of this grid; else the one of the page. */
  declare locale: string | undefined;
  /** Marks, for debugging, the text whose key has no translation. */
  declare showMissingKeys: boolean | undefined;

  constructor() {
    super();
    Object.assign(this, {
      controlled: false,
      bindingMode: 'twoWay',
      pathSyntax: 'dot',
      writeVia: 'setter',
      emitMode: 'value',
      commitMode: 'commit',
      commitDebounceMs: 250,
      rejectMode: 'revert',
      multiMode: 'intersection',
      createMissing: false,
      autoRefresh: 'reference',
      refreshIntervalMs: 1000,
      conflictPolicy: 'keepEdit',
      notifyVia: 'grid',
      loadTimeoutMs: 0,
      cycles: 'link',
      maxDepth: 100,
    });
  }
}
