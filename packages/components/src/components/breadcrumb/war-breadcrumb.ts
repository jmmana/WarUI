import type { PropertyDeclarations } from 'lit';
import { registerMessages } from '../../base/messages.js';
import { en as breadcrumbEnglish } from '@warlockcode/warui-core/i18n/messages/breadcrumb';
import { defineFeatures } from '../../base/features.js';
import { BREADCRUMB_CORE_STYLES } from './breadcrumb-base-styles.js';
import { BREADCRUMB_LAYOUT_STYLES } from './breadcrumb-styles-layout.js';
import { handleShortcut } from './breadcrumb-shortcuts.js';
import { getBreadcrumbHost } from './breadcrumb-host.js';
import { defineWarElement } from '../../base/registration.js';
import { BreadcrumbContentPropertiesBase } from './breadcrumb-base-content-properties.js';
import { BreadcrumbNavigationPropertiesBase } from './breadcrumb-base-navigation-properties.js';
import { BreadcrumbDataPropertiesBase } from './breadcrumb-base-data-properties.js';
import { BreadcrumbThemePropertiesBase } from './breadcrumb-base-theme-properties.js';
import { BreadcrumbPerformancePropertiesBase } from './breadcrumb-base-performance-properties.js';

export type { WarBreadcrumbTemplateResult, WarBreadcrumbNavigation, WarBreadcrumbItem } from './breadcrumb-types.js';

registerMessages('breadcrumb', 'en', breadcrumbEnglish);

/** Shared initial value of `favorites`, so the feature loader can compare it by identity. */

/**
 * An ordered navigation trail.
 * @tag war-breadcrumb
 * @csspart navigation - The navigation landmark.
 * @csspart list - The ordered path.
 * @csspart item - An individual step.
 * @csspart link - A linked step.
 * @csspart label - A step without a link.
 */
export class WarBreadcrumb extends BreadcrumbContentPropertiesBase {
  static override properties: PropertyDeclarations = {
    ...BreadcrumbContentPropertiesBase.properties,
    ...BreadcrumbNavigationPropertiesBase.properties,
    ...BreadcrumbDataPropertiesBase.properties,
    ...BreadcrumbThemePropertiesBase.properties,
    ...BreadcrumbPerformancePropertiesBase.properties,
  };

  /** Loaded when one of their properties is set; `breadcrumb/full` loads all. */
  static override features = defineFeatures({
    menu: {
      props: { siblingsMenu: false, childrenMenu: false, favorites: [], contextMenu: false },
      load: () => import('./features/menu.js'),
    },
    // `startEdit()` asks for it too.
    editor: { props: { editable: false }, load: () => import('./features/editor.js') },
    shortcutHelp: { props: { shortcuts: false }, load: () => import('./features/shortcut-help.js') },
    dragDrop: { props: { dropTarget: false }, load: () => import('./features/drag-drop.js') },
    sections: { props: { prefetch: false, sectionTrail: false }, load: () => import('./features/sections.js') },
    labels: { props: { labelResolver: undefined }, load: () => import('./features/labels.js') },
    // No trigger property: the first render that draws a tooltip asks for it.
    tooltip: { props: [], load: () => import('./features/tooltip.js') },
  });

  static override styles = [
    BREADCRUMB_CORE_STYLES,
    BREADCRUMB_LAYOUT_STYLES,
  ];
  constructor() {
    super();
    this.addEventListener('keydown', (event) => {
      if (this.shortcuts && !getBreadcrumbHost(this).isEditing) handleShortcut(getBreadcrumbHost(this), event);
      if (this.upShortcut && event.altKey && event.key === 'ArrowUp') {
        event.preventDefault();
        void this.goUp();
      }
    });
  }

  /** Also waits for a feature that a render asked for, such as the tooltip. */
  protected override getUpdateComplete(): Promise<boolean> {
    const done = super.getUpdateComplete();
    return customElements.get('war-tooltip') ? done : this.getFeaturesSettled(done);
  }
}

defineWarElement('breadcrumb', WarBreadcrumb);

declare global {
  interface HTMLElementTagNameMap {
    'war-breadcrumb': WarBreadcrumb;
  }
}
