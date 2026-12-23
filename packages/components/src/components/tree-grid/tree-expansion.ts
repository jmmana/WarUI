import type { PropertyDeclarations, PropertyValues } from 'lit';
import { TreeExpansionKeys } from './tree-expansion-keys.js';


/** Expansion behaviour of the grid: pointer, keyboard, bulk, reveal, state. */
export class TreeExpansion extends TreeExpansionKeys {
  static properties: PropertyDeclarations = {
    expandTrigger: { attribute: 'expand-trigger' },
    subtreeToggleModifier: { attribute: 'subtree-toggle-modifier' },
    treeKeyBindings: { attribute: false },
    indentGuides: { attribute: 'indent-guides', type: Boolean },
    indentGuideHighlight: {
      attribute: 'indent-guide-highlight',
      type: Boolean,
    },
    connectorLines: { attribute: 'connector-lines', type: Boolean },
    connectorStyle: { attribute: 'connector-style' },
    toggleIcons: { attribute: false },
    toggleTemplate: { attribute: false },
    toggleRotate: { attribute: 'toggle-rotate', type: Boolean },
    treeColumnFallback: { attribute: 'tree-column-fallback' },
    leafToggleSpacer: { attribute: 'leaf-toggle-spacer', type: Boolean },
    levelClassPrefix: { attribute: 'level-class-prefix' },
    loadingRowTemplate: { attribute: false },
    errorRowTemplate: { attribute: false },
    skeletonRows: { attribute: 'skeleton-rows', type: Number },
    autoRetry: { attribute: false },
    expansionPersistence: { attribute: false },
    expandAnimation: { attribute: false },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      type: Boolean,
    },
    focusMode: { attribute: 'focus-mode' },
  };


  // ------------------------------------------------------------ properties

  sync(changed: PropertyValues): void {
    const grid = this.grid;
    const o = grid.model.opt;
    if (grid.autoRetry && !o.childLoadRetry) {
      const a = typeof grid.autoRetry === 'object' ? grid.autoRetry : {};
      o.childLoadRetry = {
        count: (a.maxAttempts ?? 3) - 1,
        baseMs: a.backoffMs ?? 500,
        backoff: 'exponential',
      };
    }
    if (!this.persistStarted && grid.expansionPersistence) {
      this.persistStarted = true;
      this.loadPersisted();
    }
    void changed;
  }
}

export type { TreeToggleContext, TreeToggleIcon, TreeBulkResult, TreeStorageAdapter, TreeExpansionProps } from './tree-expansion-types.js';
