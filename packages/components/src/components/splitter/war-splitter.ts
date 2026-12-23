import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { splitterStyles } from './splitter-styles.js';
import { en as splitterMessages } from '@warlockcode/warui-core/i18n/messages/splitter';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import './splitter-docking.js';
import { SplitterBaseProperties } from './splitter-base-properties.js';

export type { WarSplitterOrientation, WarSplitterCause, WarSplitterLayout, WarSplitterState, WarSplitterBreakpoint, WarSplitterPreset } from './splitter-types.js';

registerMessages('splitter', 'en', splitterMessages);


/**
 * @tag war-splitter
 *
 * Resizable panes separated by dividers. Each child element is a pane,
 * configured with `data-size`, `data-min`, `data-max`, `data-title`,
 * `data-collapsible`, `data-fixed`, `data-closable`, `data-priority`,
 * `data-lazy` and `data-sync`.
 *
 * @fires war-resize-start - Cancelable; a divider is about to move.
 * @fires war-resize - Sizes are changing.
 * @fires war-resize-end - The movement finished or was cancelled.
 * @fires war-layout-change - Cancelable; the layout is about to be applied.
 * @fires war-pane-resize - One pane has a new width or height.
 * @fires war-collapse - A pane was collapsed or expanded.
 * @fires war-close - A pane was closed or reopened.
 * @fires war-reorder - Panes changed places.
 * @fires war-dock - A pane was docked by drop: beside another one or as a tab.
 * @fires war-float - A pane left the layout to float, or came back.
 * @csspart base
 * @csspart panes
 * @csspart pane
 * @csspart header
 * @csspart body
 * @csspart divider
 * @csspart grip
 * @csspart ghost
 * @slot - The panes.
 * @slot empty - Content of the empty state.
 */
export class WarSplitter extends SplitterBaseProperties {
  static override properties = {
    ...SplitterBaseProperties.properties,
  };

  static readonly suffix = 'splitter';

  static override styles = [WarKitElement.styles as never, splitterStyles];

  /** Loaded when one of their properties is set; `splitter/full` loads all. */
  static override features = defineFeatures({
    dnd: {
      props: { rearrange: false, dockable: false },
      load: () => import('./features/dnd.js'),
    },
    extras: {
      props: {
        collapseButtons: false,
        showSize: false,
        safeAreas: false,
        keyboardAvoidance: false,
        drawerBelow: 0,
        breakpoints: null,
      },
      load: () => import('./features/extras.js'),
    },
    floating: {
      props: { floatable: false, floated: false },
      load: () => import('./features/floating.js'),
    },
  });

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'animate'];
  }
}

defineWarElement('splitter', WarSplitter);

declare global {
  interface HTMLElementTagNameMap {
    'war-splitter': WarSplitter;
  }
}
