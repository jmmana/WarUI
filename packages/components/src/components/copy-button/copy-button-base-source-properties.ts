import type { PropertyDeclarations } from 'lit';
import type {
  WarCopyFormat,
  WarCopyConfirmOption,
} from './copy-button-types.js';
import { html } from 'lit';
import type { WarCopyFallback, WarCopyMask } from './copy-security.js';
import {
  DEFAULT_MAX_BYTES,
} from './copy-button-constants.js';
import { WarElement } from '../../base/war-element.js';

/** Longest text the copy button accepts by default. */
export const DEFAULT_MAX_LENGTH = 1_000_000;

/** Declares what the copy button copies: source, format, sanitizing, limits, fallback, masking, clearing and shortcut properties. */
export class CopySourcePropertiesBase extends WarElement {
  static override properties: PropertyDeclarations = {
    value: { reflect: true },
    for: {},
    from: { reflect: true },
    allowPassword: {
      type: Boolean,
      attribute: 'allow-password',
      reflect: true,
    },
    format: { reflect: true },
    html: {},
    noSanitize: { type: Boolean, attribute: 'no-sanitize', reflect: true },
    remoteImages: { type: Boolean, attribute: 'remote-images', reflect: true },
    image: {},
    delimiter: { reflect: true },
    noFormulaGuard: {
      type: Boolean,
      attribute: 'no-formula-guard',
      reflect: true,
    },
    strip: { reflect: true },
    trim: { type: Boolean, reflect: true },
    language: { reflect: true },
    separator: { reflect: true },
    unique: { type: Boolean, reflect: true },
    url: { reflect: true },
    currentUrl: { type: Boolean, attribute: 'current-url', reflect: true },
    removeParams: { attribute: 'remove-params', reflect: true },
    keepHash: { type: Boolean, attribute: 'keep-hash', reflect: true },
    copySelection: {
      type: Boolean,
      attribute: 'copy-selection',
      reflect: true,
    },
    maxLength: { type: Number, attribute: 'max-length' },
    maxBytes: { type: Number, attribute: 'max-bytes' },
    timeout: { type: Number },
    allowEmpty: { type: Boolean, attribute: 'allow-empty', reflect: true },
    noFallback: { type: Boolean, attribute: 'no-fallback', reflect: true },
    fallback: { reflect: true },
    mask: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null || value === 'false') return false;
          if (value === '' || value === 'true') return true;
          return value;
        },
      },
    },
    clearAfter: { type: Number, attribute: 'clear-after' },
    confirm: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null || value === 'false') return false;
          if (value === '' || value === 'true') return true;
          return value;
        },
      },
    },
    shortcut: { reflect: true },
  };

  declare value: string;

  declare for: string | Element | null | undefined;

  declare from: string;

  declare allowPassword: boolean;

  declare format: WarCopyFormat;

  declare html: string;

  declare noSanitize: boolean;

  declare remoteImages: boolean;

  declare image: string | Element | Blob | null | undefined;

  declare delimiter: string;

  declare noFormulaGuard: boolean;

  declare strip: string;

  declare trim: boolean;

  declare language: string;

  declare separator: string;

  declare unique: boolean;

  declare url: string;

  declare currentUrl: boolean;

  declare removeParams: string;

  declare keepHash: boolean;

  declare copySelection: boolean;

  declare maxLength: number;

  declare maxBytes: number;

  declare timeout: number;

  declare allowEmpty: boolean;

  declare noFallback: boolean;

  declare fallback: WarCopyFallback;

  declare mask: WarCopyMask;

  declare clearAfter: number;

  declare confirm: WarCopyConfirmOption;

  declare shortcut: string;

  constructor() {
    super();
    this.value = '';
    this.from = 'auto';
    this.allowPassword = false;
    this.format = 'text';
    this.html = '';
    this.noSanitize = false;
    this.remoteImages = false;
    this.delimiter = '';
    this.noFormulaGuard = false;
    this.strip = '';
    this.trim = false;
    this.language = '';
    this.separator = '\n';
    this.unique = false;
    this.url = '';
    this.currentUrl = false;
    this.removeParams = '';
    this.keepHash = false;
    this.copySelection = false;
    this.maxLength = DEFAULT_MAX_LENGTH;
    this.maxBytes = DEFAULT_MAX_BYTES;
    this.timeout = 0;
    this.allowEmpty = false;
    this.noFallback = false;
    this.fallback = 'auto';
    this.mask = false;
    this.clearAfter = 0;
    this.confirm = false;
    this.shortcut = '';
  }
}
