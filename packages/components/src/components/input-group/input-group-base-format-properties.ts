import type { PropertyDeclarations } from 'lit';

import {
  type WarInputGroupPatternDefinition,
  type WarInputGroupRule,
  type WarInputGroupSuggestion,
  type WarInputGroupValues,
} from './input-group-model.js';

import {
  type WarInputGroupValidator,
  type WarInputGroupTransform,
  type WarInputGroupSchema,
} from './input-group-types.js';

import { WarInputGroupBaseBehaviorProperties } from './input-group-base-behavior-properties.js';

/** Declares the format, parse, locale and data properties of the input group. */
export abstract class WarInputGroupBaseFormatProperties extends WarInputGroupBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    shortcuts: { attribute: false },
    focusShortcut: { attribute: 'focus-shortcut' },
    confirmActions: { attribute: false },
    confirmMessage: { attribute: 'confirm-message' },
    validators: { attribute: false },
    partErrors: { attribute: false },
    focusOnError: { type: Boolean, attribute: 'focus-on-error' },
    format: { attribute: false },
    parse: { attribute: false },
    debounce: { type: Number },
    throttle: { type: Number },
    pattern: {},
    patternLoader: { attribute: false },
    currencies: { attribute: false },
    units: { attribute: false },
    defaultCountry: { attribute: 'default-country' },
    protocols: { attribute: false },
    rules: { attribute: false },
    filters: { attribute: false },
    separators: {},
    maxTags: { type: Number, attribute: 'max-tags' },
    length: { type: Number },
    colorFormat: { attribute: 'color-format' },
    provider: { attribute: false },
    names: { attribute: false },
    nameTemplate: { attribute: 'name-template' },
    transforms: { attribute: false },
    schema: { attribute: false },
    history: { type: Boolean },
    persistKey: { attribute: 'persist-key' },
    expires: { type: Number },
    controlled: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    tooltip: {},
  };

  /** Key combinations (`ctrl+k`) mapped to action names. */
  declare shortcuts: Record<string, string> | undefined;
  declare focusShortcut: string;
  declare confirmActions: readonly string[] | undefined;
  declare confirmMessage: string;
  declare validators: Record<string, WarInputGroupValidator> | undefined;
  /** Errors by part, from validation or the server. */
  declare partErrors: WarInputGroupValues | undefined;
  declare focusOnError: boolean;
  declare format: ((values: WarInputGroupValues) => string) | undefined;
  declare parse: ((value: string) => WarInputGroupValues) | undefined;
  declare debounce: number;
  declare throttle: number;
  declare pattern: string;
  /** Loads an unregistered pattern the first time it is used. */
  declare patternLoader:
    ((name: string) => Promise<WarInputGroupPatternDefinition>) | undefined;
  declare currencies: readonly string[] | undefined;
  declare units: readonly string[] | undefined;
  declare defaultCountry: string;
  declare protocols: readonly string[] | undefined;
  declare rules: readonly WarInputGroupRule[] | undefined;
  declare filters: readonly string[] | undefined;
  declare separators: string;
  declare maxTags: number;
  declare length: number;
  declare colorFormat: 'hex' | 'rgb';
  declare provider:
    | ((query: string) => Promise<readonly WarInputGroupSuggestion[]>)
    | undefined;
  declare names: Record<string, string> | undefined;
  /** Form entry names, for example `{name}[{part}]`. */
  declare nameTemplate: string;
  declare transforms: readonly WarInputGroupTransform[] | undefined;
  declare schema: WarInputGroupSchema | undefined;
  declare history: boolean;
  declare persistKey: string;
  /** Milliseconds a persisted draft stays valid; `0` keeps it. */
  declare expires: number;
  /** The host owns the value: edits are reported, not stored. */
  declare controlled: boolean;
  declare announceLevel: 'off' | 'polite' | 'assertive';
  declare tooltip: string;

  constructor() {
    super();
    Object.assign(this, {
      focusShortcut: '',
      confirmMessage: '',
      focusOnError: false,
      debounce: 0,
      throttle: 0,
      pattern: '',
      defaultCountry: 'US',
      separators: ',',
      maxTags: 0,
      length: 6,
      colorFormat: 'hex',
      nameTemplate: '',
      history: false,
      persistKey: '',
      expires: 0,
      controlled: false,
      announceLevel: 'polite',
      tooltip: '',
    } satisfies Partial<Record<string, unknown>>);
  }
}
