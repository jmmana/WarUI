import { TabsProperties1 } from './tabs-properties-1.js';
import { TabsProperties2 } from './tabs-properties-2.js';
import { TabsProperties3 } from './tabs-properties-3.js';
import { TabsProperties4 } from './tabs-properties-4.js';
import { TabsProperties5 } from './tabs-properties-5.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { tabsStyles } from './tabs-styles.js';
import { en as tabsEnglish } from '@warlockcode/warui-core/i18n/messages/tabs';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures, loadFeature } from '../../base/features.js';

export { tabsProgressiveCss } from './tabs-constants.js';

registerMessages('tabs', 'en', tabsEnglish);

export type {
  WarTabsAdapter,
  WarTabsBrand,
  WarTabsCause,
  WarTabsChangeDetail,
  WarTabsEventMap,
  WarTabsGroup,
  WarTabsItem,
  WarTabsState,
} from './types.js';

/**
 * Tab list with panels. Each panel is a child with `slot="<value>"`; tabs come
 * from `items` or from the `data-label` of those children.
 *
 * @tag war-tabs
 * @slot - Panels use a named slot equal to their tab value.
 * @slot extra - Content beside the tab list.
 * @slot empty - Content of an empty panel; nothing is shown without it.
 * @attr {boolean} empty-state - Shows the localised empty text and action in an empty panel.
 * @slot tooltip - Replaces the tooltip content.
 * @csspart tablist - Scrollable tab list.
 * @csspart tab - A tab; the current one also has the `selected` part.
 * @csspart panel - A tab panel.
 * @csspart indicator - Sliding selection marker.
 * @csspart menu - Overflow or actions menu.
 * @fires {CustomEvent<WarTabsChangeDetail>} war-change - The selected tab changed.
 * @fires {CustomEvent<string>} war-value-change - The new value, for two-way binding.
 * @fires {CustomEvent<{ value: string }>} war-panel-render - A panel is shown for the first time.
 * @fires {CustomEvent<WarTabsChangeDetail>} war-beforechange - Cancelable, before a change.
 * @fires {CustomEvent<{ value: string }>} war-close - Cancelable, a tab is closing.
 * @fires {CustomEvent<{ item: WarTabsItem }>} war-add - Cancelable, a tab is being added.
 * @fires {CustomEvent<{ value: string; from: number; to: number }>} war-reorder - Cancelable, a tab is moving.
 * @fires {CustomEvent<{ value: string; label: string }>} war-rename - Cancelable, a tab is renamed.
 * @fires {CustomEvent<{ source: string; message: string }>} war-error - A recoverable problem.
 */
export class WarTabs extends TabsProperties5 {

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    persistence: {
      props: ['persistKey', 'syncUrl', 'hashTarget'],
      load: () => import('./features/persistence.js'),
    },
    palette: {
      props: { groups: [] },
      load: () => import('./features/palette.js'),
    },
    brand: {
      props: ['brand'],
      load: () => import('./features/brand.js'),
    },
    menu: {
      props: { menu: null },
      load: () => import('./features/menu.js'),
    },
  });

  /**
   * Holds the first update until persistence has loaded when a key, URL sync or hash target needs it.
   * @exception Core exception: restoring the stored tab must happen before the first render, so the core waits for the chunk; a later load would show the default tab first and overwrite stored values.
   */
  protected override scheduleUpdate(): void | Promise<unknown> {
    if (this.hasUpdated || !(this.persistKey || this.syncUrl || this.hashTarget))
      return super.scheduleUpdate();
    return loadFeature(this, 'persistence').then(() => super.scheduleUpdate());
  }

  static override styles = [WarElement.styles, tabsStyles];
  static override properties = {
    ...TabsProperties1.properties,
    ...TabsProperties2.properties,
    ...TabsProperties3.properties,
    ...TabsProperties4.properties,
    ...TabsProperties5.properties,
  };

}

defineWarElement('tabs', WarTabs);

declare global {
  interface HTMLElementTagNameMap {
    'war-tabs': WarTabs;
  }
}
