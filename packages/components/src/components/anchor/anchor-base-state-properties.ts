import type { PropertyDeclarations } from 'lit';
import { AnchorBaseRender } from './anchor-base-render.js';

/** Internal view state properties of the anchor. */
export abstract class AnchorBaseStateProperties extends AnchorBaseRender {
  static override properties: PropertyDeclarations = {
    values: { state: true },

    ratio: { state: true },

    sectionRatio: { state: true },

    folded: { state: true },

    note: { state: true },

    narrow: { state: true },

    listScroll: { state: true },
  };

  declare private values: string[];

  declare private ratio: number;

  declare private sectionRatio: number;

  declare private folded: string[];

  declare private note: string;

  declare private narrow: boolean;

  declare private listScroll: number;

  constructor() {
    super();
    this.values = [];
    this.ratio = 0;
    this.sectionRatio = 0;
    this.folded = [];
    this.note = '';
    this.narrow = false;
    this.listScroll = 0;
  }

}
