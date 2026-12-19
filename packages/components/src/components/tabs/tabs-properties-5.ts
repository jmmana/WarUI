import { type PropertyDeclarations } from 'lit';
import { TabsProperties4 } from './tabs-properties-4.js';

/** Reactive properties group 5 of the tabs. */
export class TabsProperties5 extends TabsProperties4 {
  static override properties: PropertyDeclarations = {
    focused: { state: true },
    layout: { state: true },
    menu: { state: true },
    editing: { state: true },
    tip: { state: true },
    notice: { state: true },
    detached: { state: true },
    shown: { state: true },
  };

  declare protected focused: string;

  declare protected layout: 'tabs' | 'accordion' | 'select';

  declare protected menu: { type: 'more' | 'actions'; value: string } | null;

  declare protected editing: string;

  declare protected tip: string;

  declare protected notice: string;

  declare protected detached: string[];

  declare protected shown: number;

  constructor() {
    super();
    this.focused = '';
    this.layout = 'tabs';
    this.menu = null;
    this.editing = '';
    this.tip = '';
    this.notice = '';
    this.detached = [];
    this.shown = 0;
  }
}
