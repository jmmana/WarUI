import type { WarPasswordInputDiagnostics } from './password-input-types.js';
import type { PropertyDeclarations } from 'lit';
import { PasswordInputBaseRender } from './password-input-base-render.js';

/** Layout, locale and internal state properties of the password input. */
export abstract class PasswordInputBaseStateProperties extends PasswordInputBaseRender {
  static override properties: PropertyDeclarations = {
    help: {},

    density: { reflect: true },

    vertical: { type: Boolean, reflect: true },

    textDirection: { attribute: 'text-direction' },

    messages: { attribute: false },

    numberingSystem: { attribute: 'numbering-system' },

    ruleOrder: { attribute: 'rule-order' },

    clock: { attribute: false },

    capsLock: { state: true },

    confirmValue: { state: true },

    check: { state: true },

    notice: { state: true },

    waiting: { state: true },

    focused: { state: true },

    shift: { state: true },

    helpOpen: { state: true },

    formDisabled: { state: true },

    lastCharacter: { state: true },
  };


  declare help: string;

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare vertical: boolean;

  declare textDirection: 'ltr' | 'rtl' | 'auto';

  declare messages: Readonly<Record<string, string>>;

  declare numberingSystem: string;

  declare ruleOrder: 'policy' | 'alphabetical';

  declare clock: (() => number) | undefined;

  declare private capsLock: boolean;

  declare private confirmValue: string;

  declare private check: WarPasswordInputDiagnostics['check'];

  declare private notice: string;

  declare private waiting: number;

  declare private focused: boolean;

  declare private shift: boolean;

  declare private helpOpen: boolean;

  declare private formDisabled: boolean;

  declare private lastCharacter: string;

  constructor() {
    super();
    this.help = '';
    this.density = 'comfortable';
    this.vertical = false;
    this.textDirection = 'ltr';
    this.messages = {};
    this.numberingSystem = '';
    this.ruleOrder = 'policy';
    this.capsLock = false;
    this.confirmValue = '';
    this.check = 'idle';
    this.notice = '';
    this.waiting = 0;
    this.focused = false;
    this.shift = false;
    this.helpOpen = false;
    this.formDisabled = false;
    this.lastCharacter = '';
  }

}
