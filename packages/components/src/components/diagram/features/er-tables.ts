/**
 * ER table extras: long tables collapse, header colours, "has note" markers
 * and a flow legend. Loaded when `tableOptions` is set.
 * Roadmap: DIAG-A16-F09 (#3794).
 */
import { ER_NODE_TYPE } from '@warlockcode/warui-core/diagram/er';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { WarFeatureController } from '../../../base/features.js';
import type { DiagramHost } from '../diagram-host.js';
import { getShownColumns } from '../er-collapse.js';
import { TableExtras } from '../er-table-controller.js';

export { styles } from '../er-table-styles.js';

/** The node the renderer draws: only the columns that are shown. */
export function resolveShownNode(host: DiagramHost, node: DiagramNode): DiagramNode {
  const limit = host.tableOptions?.collapsedColumns ?? 0;
  if (!limit || node.type !== ER_NODE_TYPE) return node;
  return { ...node, data: { ...node.data, columns: getShownColumns(node, limit) as never } };
}

/** Creates the table behaviour of one diagram. */
export function createController(host: never): WarFeatureController {
  return new TableExtras(host as DiagramHost);
}
