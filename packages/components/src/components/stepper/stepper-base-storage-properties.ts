import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { type WarStepperRouter, type WarStepperSnapshot, type WarStepperStorage } from './stepper-model.js';

/** URL sync, storage, resume, warnings and debug properties of the stepper. */
export abstract class WarStepperBaseStorageProperties extends WarKitElement {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    urlSync: { attribute: 'url-sync' },
    serverUrl: { attribute: 'server-url' },
    urlParam: { attribute: 'url-param' },
    historyMode: { attribute: 'history-mode' },
    router: { attribute: false },
    titleSync: { type: Boolean, attribute: 'title-sync' },
    storage: { attribute: false },
    redact: { type: Array },
    ttl: { type: Number },
    version: { type: Number },
    migrate: { attribute: false },
    resume: {},
    syncTabs: { type: Boolean, attribute: 'sync-tabs' },
    warnUnsaved: { type: Boolean, attribute: 'warn-unsaved' },
    unstyled: { type: Boolean, reflect: true },
    debug: { type: Boolean },
    warningLevel: { attribute: 'warning-level' },
    suppress: { attribute: false },
  };

  declare urlSync: '' | 'none' | 'query' | 'hash' | 'path';
  /** The request URL during server rendering: the first render already shows the step it names. */
    declare serverUrl: string;
  declare urlParam: string;
  declare historyMode: 'push' | 'replace';
  declare router: WarStepperRouter | null;
  declare titleSync: boolean;
  declare storage: 'local' | 'session' | WarStepperStorage;
  declare redact: string[];
  declare ttl: number;
  declare version: number;
  declare migrate:
      ((old: WarStepperSnapshot) => WarStepperSnapshot | null) | null;
  declare resume: 'auto' | 'ask';
  declare syncTabs: boolean;
  declare warnUnsaved: boolean;
  declare unstyled: boolean;
  declare debug: boolean;
  /** What `debug` does with each problem: `warn` (default), `error`, `throw` or `silent`. */
    declare warningLevel: 'silent' | 'warn' | 'error' | 'throw';
  /** Problem types that are never reported. */
    declare suppress: string[] | undefined;

  constructor() {
    super();
    this.urlSync = '';
    this.urlParam = 'step';
    this.historyMode = 'push';
    this.router = null;
    this.serverUrl = '';
    this.titleSync = false;
    this.storage = 'local';
    this.redact = [];
    this.ttl = 0;
    this.version = 1;
    this.migrate = null;
    this.resume = 'auto';
    this.syncTabs = false;
    this.warnUnsaved = false;
    this.unstyled = false;
    this.debug = false;
    this.warningLevel = 'warn';
  }
}
