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

    isNarrow: { state: true },

    listScroll: { state: true },
  };

  declare private values: string[];

  declare private ratio: number;

  declare private sectionRatio: number;

  declare private folded: string[];

  declare private note: string;

  declare private isNarrow: boolean;

  declare private listScroll: number;

  /** Sets the default values of the state properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      values: [],
      ratio: 0,
      sectionRatio: 0,
      folded: [],
      note: '',
      isNarrow: false,
      listScroll: 0,
    });
  }

}
