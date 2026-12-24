import { html, type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { defineFeatures } from '../../base/features.js';
import { WarElement } from '../../base/war-element.js';
import type { GroupPanelApi } from './grid-group-panel-host.js';
import { gridGroupPanelStyles } from './grid-group-panel-styles.js';

/**
 * Draws grouping controls above a grid and binds them to the headless grouping API.
 * @tag war-grid-group-panel
 */
export class WarGridGroupPanel extends WarElement {
  static override properties = {
    grid: { attribute: false },
  };

  /** The panel and its drag, touch and keyboard behaviour download when `grid` is set. */
  static override features = defineFeatures({
    grid: {
      props: ['grid'],
      load: () => import('./features/grid.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    gridGroupPanelStyles,
  ];

  declare grid: GroupPanelApi | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  protected override render() {
    return html`${this.renderFeature('grid')}`;
  }
}

defineWarElement('grid-group-panel', WarGridGroupPanel);

declare global {
  interface HTMLElementTagNameMap {
    'war-grid-group-panel': WarGridGroupPanel;
  }
}
