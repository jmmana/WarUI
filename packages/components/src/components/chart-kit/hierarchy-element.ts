import { type PropertyDeclarations } from 'lit';
import { defineFeatures } from '../../base/features.js';
import type { WarHierarchyColorMode, WarHierarchyLabels, WarHierarchyNote, WarHierarchyView } from './hierarchy-element-types.js';
import { HierarchyElementBaseProperties } from './hierarchy-element-base-properties.js';

export type { WarHierarchyColorMode, WarHierarchyLabels, WarHierarchyNote, WarHierarchyView } from './hierarchy-element-types.js';

/** Shared behaviour of the charts that draw a tree. */
export abstract class WarHierarchyElement extends HierarchyElementBaseProperties {
  static override properties: PropertyDeclarations = {
    ...HierarchyElementBaseProperties.properties,
  };

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    extras: {
      props: { lineage: false, topList: 0, insights: false, details: false },
      load: () => import('./features/extras.js'),
    },
  });

  constructor() {
    super();
    this.sort = 'desc';
    this.height = 320;
  }
}
