/** The data options of `war-property-grid`: binding, commits and history. */
import { PropertyGridApi } from './property-grid-api.js';
import type {
  ChangeDecision,
  ChangeRecord,
  ProposedChange,
  WarPropertyArrayChange,
  WarPropertyArrayOptions,
  WarPropertyBindingMode,
  WarPropertyDiscovery,
  WarPropertyHistoryOptions,
  WarPropertyHistoryState,
  WarPropertyParseError,
} from './property-grid-types.js';

/** Reactive options that only the lazy code reads. */
export abstract class PropertyGridOptions extends PropertyGridApi {
  static override properties = {
    defaultValue: { attribute: false },
    onValueChange: { attribute: false },
    onPropertyChange: { attribute: false },
    controlled: { type: Boolean },
    bindingMode: { type: String, attribute: 'binding-mode' },
    pathSyntax: { type: String, attribute: 'path-syntax' },
    discovery: { attribute: false },
    writeVia: { type: String, attribute: 'write-via' },
    emitMode: { type: String, attribute: 'emit-mode' },
    arrays: { attribute: false },
    onArrayChange: { attribute: false },
    commitMode: { type: String, attribute: 'commit-mode' },
    commitDebounceMs: { type: Number, attribute: 'commit-debounce-ms' },
    onPendingChange: { attribute: false },
    onParseError: { attribute: false },
    beforeChange: { attribute: false },
    onChangeRejected: { attribute: false },
    rejectMode: { type: String, attribute: 'reject-mode' },
    onDirtyChange: { attribute: false },
    history: { attribute: false },
    onHistoryChange: { attribute: false },
    targets: { attribute: false },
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
    ((value: never, record: ChangeRecord) => void) | undefined;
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
  declare onArrayChange:
    ((change: WarPropertyArrayChange) => void) | undefined;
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
        change: ProposedChange,
      ) => ChangeDecision | PromiseLike<ChangeDecision>)
    | undefined;
  /** @ignore */
  declare onChangeRejected:
    ((change: ProposedChange, reason: string) => void) | undefined;
  /** What the editor shows after a rejection. */
  declare rejectMode: 'revert' | 'keepEditing';
  /** @ignore */
  declare onDirtyChange: ((dirty: boolean) => void) | undefined;
  declare history: WarPropertyHistoryOptions | undefined;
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

  constructor() {
    super();
    this.defaultValue = undefined;
    this.controlled = false;
    this.bindingMode = 'twoWay';
    this.pathSyntax = 'dot';
    this.writeVia = 'setter';
    this.emitMode = 'value';
    this.targets = undefined;
    this.commitMode = 'commit';
    this.commitDebounceMs = 250;
    this.rejectMode = 'revert';
    this.multiMode = 'intersection';
    this.createMissing = false;
  }
}
