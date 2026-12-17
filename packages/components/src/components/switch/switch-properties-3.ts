import { detail } from './switch-toggle.js';
import { type WarSwitchChangeDetail } from './switch-types.js';
import { type PropertyDeclarations } from 'lit';
import { SwitchProperties2 } from './switch-properties-2.js';

/** Reactive properties group 3 of the switch. */
export class SwitchProperties3 extends SwitchProperties2 {
  static override properties: PropertyDeclarations = {
    size: { reflect: true },
    tone: { reflect: true },
    ssr: { type: Boolean, reflect: true },
    progressive: { type: Boolean },
    conflictRule: { attribute: 'conflict-rule' },
    updatedAt: { type: Number, attribute: 'updated-at' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    print: { converter: { fromAttribute: (v: string | null) => v !== 'false' } },
    failSafe: { attribute: 'fail-safe' },
    timeZone: { attribute: 'time-zone' },
    locale: {},
    partsShown: { state: true },
    keymap: {},
    enterToggles: { type: Boolean, attribute: 'enter-toggles' },
    draggable: { type: Boolean },
    flickVelocity: { type: Number, attribute: 'flick-velocity' },
    holdToToggle: { type: Boolean, attribute: 'hold-to-toggle' },
    holdDuration: { type: Number, attribute: 'hold-duration' },
    debounce: { type: Number },
    lock: { type: Number },
    beforeChange: { attribute: false },
    states: { type: Boolean },
    haptics: { type: Boolean },
    sound: { type: Boolean },
    shortcut: {},
    touchTarget: { type: Number, attribute: 'touch-target' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    emptyContent: { attribute: 'empty-content' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    showDiagnostics: { type: Boolean, attribute: 'show-diagnostics' },
  };

  declare ssr: boolean;

  declare progressive: boolean;

  declare conflictRule: 'stored' | 'default' | 'newest';

  declare updatedAt: number;

  declare lazyParts: boolean;

  declare print: boolean;

  declare failSafe: '' | 'on' | 'off';

  declare timeZone: string;

  declare locale: string;

  declare protected partsShown: boolean;

  declare keymap: string;

  declare enterToggles: boolean;

  declare draggable: boolean;

  declare flickVelocity: number;

  declare holdToToggle: boolean;

  declare holdDuration: number;

  declare debounce: number;

  declare lock: number;

  declare beforeChange:
    | ((detail: WarSwitchChangeDetail) => boolean | Promise<boolean>)
    | undefined;

  declare states: boolean;

  declare haptics: boolean;

  declare sound: boolean;

  declare shortcut: string;

  declare touchTarget: number;

  declare size: 'sm' | 'md' | 'lg';

  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

  declare renderBudget: number;

  declare maxPoints: number;

  declare emptyContent: string;

  declare resizeMode: 'none' | 'auto';

  declare minSize: number;

  declare showDiagnostics: boolean;

  constructor() {
    super();
    this.size = 'md';
    this.tone = 'primary';
    this.ssr = false;
    this.progressive = false;
    this.conflictRule = 'stored';
    this.updatedAt = 0;
    this.lazyParts = false;
    this.print = true;
    this.failSafe = '';
    this.timeZone = '';
    this.locale = '';
    this.partsShown = true;
    this.keymap = 'space,enter';
    this.enterToggles = true;
    this.draggable = false;
    this.flickVelocity = 0;
    this.holdToToggle = false;
    this.holdDuration = 600;
    this.debounce = 0;
    this.lock = 0;
    this.beforeChange = undefined;
    this.states = true;
    this.haptics = false;
    this.sound = false;
    this.shortcut = '';
    this.touchTarget = 0;
    this.renderBudget = 4;
    this.maxPoints = 100;
    this.emptyContent = '';
    this.resizeMode = 'none';
    this.minSize = 160;
    this.showDiagnostics = false;
  }
}
