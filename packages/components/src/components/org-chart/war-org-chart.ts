import { defineWarElement } from '../../base/registration.js';
import { WarChartElement } from '../chart-kit/chart-element.js';
import { defineFeatures } from '../../base/features.js';
import { getOrgChartHost } from './org-host.js';
import { ORG_LAYOUT_STYLES } from './org-styles-layout.js';
import './org-interaction.js';
import { OrgBaseDataProperties } from './org-base-data-properties.js';
import { OrgBaseLayoutProperties } from './org-base-layout-properties.js';
import { OrgBaseInteractionProperties } from './org-base-interaction-properties.js';

export type { WarOrgChartConnectorStyle, WarOrgChartShape, WarOrgChartFilterMode, WarOrgChartAction, WarOrgChartLink, WarOrgChartRule, WarOrgChartRelations, WarOrgChartStats, WarOrgChartSummaryItem, WarOrgChartKeymap, WarOrgChartTourStep, WarOrgChartUsage, WarOrgChartDiff } from './org-types.js';

/**
 * Organisation chart: people or units laid out as a tree, from flat records
 * with parent ids or from nested records.
 *
 * @element war-org-chart
 * @fires {CustomEvent} war-item-click - A node was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a node.
 * @fires {CustomEvent} war-item-menu - Context menu of a node was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A category is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-toggle - A branch was expanded or collapsed.
 * @fires {CustomEvent} war-change - The structure was edited.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - A branch or `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown snapshot changed.
 * @fires {CustomEvent} war-tour-step - The guided tour moved to another node.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One node.
 * @csspart node-name - The name of a node.
 * @csspart node-title - The second line of a node.
 * @csspart connector - A line between a manager and a report.
 * @csspart toggle - The expand and collapse button of a node.
 * @csspart band - A level band.
 * @csspart minimap - The overview map.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @csspart group - A region around the nodes of one group.
 * @csspart summary - The strip of totals.
 * @csspart detail - The details of the selected node.
 * @csspart tour - The note of the current tour step.
 * @cssprop --war-chart-color-1 - First category colour (up to 12).
 */
export class WarOrgChart extends OrgBaseInteractionProperties {
  static override properties = {
    ...OrgBaseDataProperties.properties,
    ...OrgBaseLayoutProperties.properties,
    ...OrgBaseInteractionProperties.properties,
  };

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    panels: {
      props: {
        summary: false,
        detailPanel: false,
        breadcrumbs: false,
        tourIndex: -1,
      },
      load: () => import('./features/panels.js'),
    },
    decorations: {
      props: {
        levelBands: false,
        groupField: '',
        links: undefined,
        avatarStack: false,
        nodeActions: false,
      },
      load: () => import('./features/decorations.js'),
    },
    editing: {
      props: { inlineEdit: false, draggable: false },
      load: () => import('./features/editing.js'),
    },
    table: {
      props: { tableView: false },
      load: () => import('./features/table.js'),
    },
    controls: {
      props: { controls: false },
      load: () => import('./features/controls.js'),
    },
    minimap: {
      props: { minimap: false },
      load: () => import('./features/minimap.js'),
    },
  });

  static override styles = [
    WarChartElement.styles,
    ORG_LAYOUT_STYLES,
  ];

  constructor() {
    super();
    this.labelField = 'name';
    this.legend = 'none';
    this.height = 0;
    this.addEventListener('keydown', (e) => getOrgChartHost(this).treeKey(e), true);
  }
}

defineWarElement('org-chart', WarOrgChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-org-chart': WarOrgChart;
  }
}
