/** Turns a flow into a laid out diagram model. */
import { layoutDiagram } from '@warlockcode/warui-core/diagram/layout';
import {
  createDiagramModel,
  type DiagramConnector,
  type DiagramModel,
  type DiagramNode,
} from '@warlockcode/warui-core/diagram/model';
import { getConnectionOutput } from '@warlockcode/warui-core/workflow-designer/model';
import {
  getBranchName,
  getStepName,
  getTypeName,
  type Translate,
} from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

interface Built {
  readonly key: string;
  readonly model: DiagramModel;
  /** The branch name of each drawn connection, empty for a single way out. */
  readonly branches: ReadonlyMap<string, string>;
}

const built = new WeakMap<WarWorkflowDesigner, Built>();

const NODE = { width: 208, height: 68, x: 0, y: 0, type: 'step' };

/** The steps and connections that can be drawn: unique ids, both ends present. */
function readGraph(host: WarWorkflowDesigner, t: Translate) {
  const steps = new Map(host.flow.steps.map((step) => [step.id, step]));
  const branches = new Map<string, string>();
  const nodes: DiagramNode[] = [...steps.values()]
    .filter((step) => step.id.trim())
    .map((step) => {
      const name = getStepName(step, host.types, t);
      const status = host.runStatus?.[step.id];
      const parts = [
        name,
        getTypeName(host.types.get(step.type), t),
        status && t(`workflowStatus_${status}`),
      ];
      return {
        ...NODE,
        id: step.id,
        data: { label: parts.filter(Boolean).join(', ') },
      };
    });
  const connectors: DiagramConnector[] = [];
  for (const link of host.flow.connections) {
    const source = steps.get(link.from);
    if (
      !source?.id.trim() ||
      !steps.get(link.to)?.id.trim() ||
      !link.id.trim() ||
      branches.has(link.id)
    )
      continue;
    branches.set(
      link.id,
      getBranchName(
        source,
        host.types,
        getConnectionOutput(host.flow, host.types, link),
        t,
      ),
    );
    const ends = { source: { nodeId: link.from }, target: { nodeId: link.to } };
    connectors.push({
      ...ends,
      id: link.id,
      type: 'orthogonal',
      targetDecorator: 'arrow',
    });
  }
  return { nodes, connectors, branches };
}

/** The diagram of the flow; laid out again only when something drawn changes. */
export function buildDiagramModel(
  host: WarWorkflowDesigner,
  t: Translate,
): Built {
  const { nodes, connectors, branches } = readGraph(host, t);
  const sideways = host.matches(':dir(rtl)') ? 'RL' : 'LR';
  const orientation = host.orientation === 'horizontal' ? sideways : 'TB';
  const key = JSON.stringify([nodes, connectors, [...branches], orientation]);
  const last = built.get(host);
  if (last?.key === key) return last;
  const places = layoutDiagram(nodes, connectors, {
    orientation,
    spacing: { x: 40, y: 60 },
    alignment: 'center',
  });
  const placed = nodes.map((node) => ({ ...node, ...places.get(node.id) }));
  const next = {
    key,
    model: createDiagramModel({ nodes: placed, connectors }),
    branches,
  };
  built.set(host, next);
  return next;
}
