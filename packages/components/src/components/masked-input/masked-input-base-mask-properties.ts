import { MaskedInputBaseBehavior } from './masked-input-base-behavior.js';
import { WarTextBox } from '../text-box/war-text-box.js';
import type { WarMaskedInputBlocks, WarMaskedInputDefinitions } from './mask-engine.js';
import type { WarMaskedInputSubmit, WarMaskedInputValidator, WarMaskedInputDispatch } from './masked-input-types.js';
import { undo } from './masked-input-value.js';

/** Propiedades reactivas de máscara, preset, bloques y formato de `WarMaskedInput`. */
export class MaskedInputBaseMaskProperties extends MaskedInputBaseBehavior {
  static override properties = {
    ...MaskedInputBaseBehavior.properties,
    ...WarTextBox.properties,
    preset: {},
    country: {},
    idType: { attribute: 'id-type' },
    decimals: { type: Number },
    currency: {},
    unit: {},
    groups: {},
    min: { type: Number },
    max: { type: Number },
    maskDefinitions: { attribute: false },
    blocks: { attribute: false },
    dispatch: { attribute: false },
    placeholderChar: { attribute: 'placeholder-char' },
    ghost: { type: Boolean, reflect: true },
    normalizeAccents: { type: Boolean, attribute: 'normalize-accents' },
    noSanitize: { type: Boolean, attribute: 'no-sanitize' },
    includeAffixes: { type: Boolean, attribute: 'include-affixes' },
    submitValue: { attribute: 'submit-value' },
    editMode: { attribute: 'edit-mode', reflect: true },
    keepSlots: { type: Boolean, attribute: 'keep-slots' },
    stepKeys: { type: Boolean, attribute: 'step-keys' },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    undoGroupMs: { type: Number, attribute: 'undo-group-ms' },
    validators: { attribute: false },
    secret: { type: Boolean, reflect: true },
    revealTimeout: { type: Number, attribute: 'reveal-timeout' },
  };

  /** Name of a built-in or registered format, such as `phone` or `card`. */
  declare preset: string;

  declare country: string;

  declare idType: string;

  declare decimals: number | undefined;

  declare currency: string;

  declare unit: string;

  /** Lengths of serial key groups, such as `5-5-5`. */
  declare groups: string;

  declare min: number | undefined;

  declare max: number | undefined;

  /** Extra placeholder characters and the characters each accepts. */
  declare maskDefinitions: WarMaskedInputDefinitions | undefined;

  declare blocks: WarMaskedInputBlocks | undefined;

  /** Chooses one of `masks` from what is typed. */
  declare dispatch: WarMaskedInputDispatch | undefined;

  declare placeholderChar: string;

  declare ghost: boolean;

  declare normalizeAccents: boolean;

  declare noSanitize: boolean;

  declare includeAffixes: boolean;

  declare submitValue: WarMaskedInputSubmit;

  declare editMode: 'insert' | 'overwrite';

  /** Deleting leaves the position empty instead of shifting the text left. */
  declare keepSlots: boolean;

  /** Arrow up and down step the number under the caret. */
  declare stepKeys: boolean;

  declare autoAdvance: boolean;

  declare undoGroupMs: number;

  declare validators: readonly WarMaskedInputValidator[] | undefined;

  declare secret: boolean;

  declare revealTimeout: number;

  constructor() {
    super();
    this.preset = '';
    this.country = '';
    this.idType = 'us-ssn';
    this.currency = 'USD';
    this.unit = '';
    this.groups = '4-4-4';
    this.placeholderChar = '_';
    this.ghost = false;
    this.normalizeAccents = false;
    this.noSanitize = false;
    this.includeAffixes = false;
    this.submitValue = 'masked';
    this.editMode = 'insert';
    this.keepSlots = false;
    this.stepKeys = false;
    this.autoAdvance = false;
    this.undoGroupMs = 500;
    this.secret = false;
    this.revealTimeout = 0;
  }
}
