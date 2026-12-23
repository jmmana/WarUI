import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { type WarTourContext, type WarTourDefinition, type WarTourStep } from './tour-model.js';

import { WarTourBaseStyleProperties } from './tour-base-style-properties.js';

/** Steps, tours, open state, index, context and variables properties of the tour. */
export abstract class WarTourBaseCoreProperties extends WarTourBaseStyleProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    ...WarKitElement.properties,
    steps: { type: Array },
    tours: { type: Object },
    tour: {},
    opened: { type: Boolean, attribute: 'open', reflect: true },
    index: { type: Number, reflect: true },
    context: { type: Object },
    variables: { type: Object },
  };

  declare steps: readonly WarTourStep[];
  declare tours: Record<string, WarTourDefinition> | null;
  declare tour: string;
  declare opened: boolean;
  declare index: number;
  declare context: WarTourContext | null;
  declare variables: Record<string, string | number | Date> | null;

  constructor() {
    super();
    this.steps = [];
    this.tours = null;
    this.tour = '';
    this.opened = false;
    this.index = 0;
    this.context = null;
    this.variables = null;
  }
}
