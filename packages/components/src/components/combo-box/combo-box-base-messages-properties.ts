import type { PropertyDeclarations } from 'lit';

import { WarAutocomplete } from '../autocomplete/war-autocomplete.js';

import { type WarComboBoxClassNames } from './combo-class-names.js';
import { type WarComboBoxCatalog } from './combo-messages.js';

/** Messages, test and warning properties of the combo box. */
export abstract class ComboBoxMessagesProperties extends WarAutocomplete {
  static override properties: PropertyDeclarations = {
    locale: {},
    catalog: { attribute: false },
    pseudo: { type: Boolean },
    sort: {},
    size: { reflect: true },
    variant: { reflect: true },
    density: { reflect: true },
    status: { reflect: true },
    statusMessage: { attribute: 'status-message' },
    floatingLabel: {
      type: Boolean,
      attribute: 'floating-label',
      reflect: true,
    },
    unstyled: { type: Boolean, reflect: true },
    classNames: { attribute: false },
    clearIcon: { attribute: 'clear-icon' },
    toggleIcon: { attribute: 'toggle-icon' },
    checkIcons: { attribute: 'check-icons' },
    lazy: { type: Boolean },
    restoreScroll: { type: Boolean, attribute: 'restore-scroll' },
    keepFilter: { type: Boolean, attribute: 'keep-filter' },
    testId: { attribute: 'test-id' },
    testMode: { type: Boolean, attribute: 'test-mode' },
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    suppressWarnings: { attribute: 'suppress-warnings' },
    expanded: { state: true },
    focused: { state: true },
    validatorMessage: { state: true },
    pending: { state: true },
    showErrors: { state: true },
  };

  /** Locale tag for messages, sorting, case folding and word breaking. */
    declare locale: string;
  declare catalog: WarComboBoxCatalog | undefined;
  declare pseudo: boolean;
  declare sort: '' | 'asc' | 'desc' | 'relevance';
  declare size: 'sm' | 'md' | 'lg';
  declare variant: 'outlined' | 'filled' | 'underlined' | 'borderless';
  declare density: 'compact' | 'default' | 'comfortable';
  declare status: '' | 'success' | 'warning' | 'danger';
  declare statusMessage: string;
  declare floatingLabel: boolean;
  declare unstyled: boolean;
  /** Extra classes per part name; a function receives the part state. */
    declare classNames: WarComboBoxClassNames | undefined;
  declare clearIcon: string;
  declare toggleIcon: string;
  /** Checked and unchecked marks, separated by a space. */
    declare checkIcons: string;
  declare lazy: boolean;
  declare restoreScroll: boolean;
  declare keepFilter: boolean;
  declare testId: string;
  declare testMode: boolean;
  declare devWarnings: boolean;
  /** Warning codes to ignore, separated by spaces. */
    declare suppressWarnings: string;
  declare protected expanded: boolean;
  declare protected focused: boolean;
  declare protected validatorMessage: string;
  declare protected pending: boolean;
  declare protected showErrors: boolean;

  constructor() {
    super();
    this.expanded = false;
    this.focused = false;
    this.validatorMessage = '';
    this.pending = false;
    this.showErrors = false;
    this.locale = '';
    this.catalog = undefined;
    this.pseudo = false;
    this.sort = '';
    this.size = 'md';
    this.variant = 'outlined';
    this.density = 'default';
    this.status = '';
    this.statusMessage = '';
    this.floatingLabel = false;
    this.unstyled = false;
    this.clearIcon = '×';
    this.toggleIcon = '▾';
    this.checkIcons = '☑ ☐';
    this.lazy = false;
    this.restoreScroll = false;
    this.keepFilter = false;
    this.testId = '';
    this.testMode = false;
    this.devWarnings = false;
    this.suppressWarnings = '';
  }
}
