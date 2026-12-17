import { state } from './switch-value.js';
import { type PropertyDeclarations } from 'lit';
import { SwitchProperties1 } from './switch-properties-1.js';

/** Reactive properties group 2 of the switch. */
export class SwitchProperties2 extends SwitchProperties1 {
  static override properties: PropertyDeclarations = {
    color: {},
    shape: { reflect: true },
    thumbTemplate: { attribute: false },
    loading: { type: Boolean, reflect: true },
    variant: { reflect: true },
    options: {},
    animation: { reflect: true },
    duration: { type: Number },
    tooltip: {},
    helpText: { attribute: 'help-text' },
    legend: {},
    master: { type: Boolean, reflect: true },
    dependsOn: { attribute: 'depends-on' },
    exclusive: { type: Boolean, reflect: true },
    presets: { attribute: false },
    filter: {},
    showModified: { type: Boolean, attribute: 'show-modified' },
    modifiedLabel: { attribute: 'modified-label' },
    locked: { type: Boolean, reflect: true },
    lockReason: { attribute: 'lock-reason' },
    schedule: {},
    autoOff: { type: Number, attribute: 'auto-off' },
    autosave: {},
    submitAs: { attribute: 'submit-as' },
    pattern: { reflect: true },
    conflict: {},
    trackHistory: { type: Boolean, attribute: 'track-history' },
    testing: { type: Boolean, reflect: true },
    persistKey: { attribute: 'persist-key' },
    syncTabs: { type: Boolean, attribute: 'sync-tabs' },
    offlineQueue: { type: Boolean, attribute: 'offline-queue' },
    optimistic: { type: Boolean },
  };

  declare color: string;

  declare shape: 'pill' | 'square' | 'rounded';

  declare thumbTemplate: ((state: string) => string) | undefined;

  declare loading: boolean;

  declare variant: 'switch' | 'row' | 'segmented' | 'cell';

  /** Two comma-separated option labels for the segmented variant (off, on). */
  declare options: string;

  declare animation: 'none' | 'slide' | 'fade';

  declare duration: number;

  declare tooltip: string;

  declare helpText: string;

  declare legend: string;

  declare master: boolean;

  declare dependsOn: string;

  declare exclusive: boolean;

  declare presets:
    | { [name: string]: { [member: string]: boolean } }
    | undefined;

  declare filter: string;

  declare showModified: boolean;

  declare modifiedLabel: string;

  declare locked: boolean;

  declare lockReason: string;

  declare schedule: string;

  declare autoOff: number;

  declare autosave: string;

  declare submitAs: 'mapped' | 'boolean' | 'onoff';

  declare pattern: '' | 'theme' | 'consent' | 'flags' | 'permissions' | 'device';

  declare conflict: 'server' | 'local' | 'ask';

  declare trackHistory: boolean;

  declare testing: boolean;

  declare persistKey: string;

  declare syncTabs: boolean;

  declare offlineQueue: boolean;

  declare optimistic: boolean;

  constructor() {
    super();
    this.color = '';
    this.shape = 'pill';
    this.thumbTemplate = undefined;
    this.loading = false;
    this.variant = 'switch';
    this.options = '';
    this.animation = 'slide';
    this.duration = 120;
    this.tooltip = '';
    this.helpText = '';
    this.legend = '';
    this.master = false;
    this.dependsOn = '';
    this.exclusive = false;
    this.presets = undefined;
    this.filter = '';
    this.showModified = false;
    this.modifiedLabel = 'Modified';
    this.locked = false;
    this.lockReason = '';
    this.schedule = '';
    this.autoOff = 0;
    this.autosave = '';
    this.submitAs = 'mapped';
    this.pattern = '';
    this.conflict = 'server';
    this.trackHistory = false;
    this.testing = false;
    this.persistKey = '';
    this.syncTabs = false;
    this.offlineQueue = false;
    this.optimistic = false;
  }
}
