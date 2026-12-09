import { diagramDemo, grid, named } from '../../lib/diagram-shape-demos.js';
import { choice } from '../../lib/viz-example.js';

const catalog: Record<string, string[]> = {
  basic: [
    'rectangle',
    'rounded-rectangle',
    'ellipse',
    'circle',
    'triangle',
    'diamond',
    'line-box',
  ],
  flowchart: [
    'process',
    'decision',
    'terminator',
    'data',
    'document',
    'multi-document',
    'predefined-process',
    'manual-input',
    'manual-operation',
    'preparation',
    'database',
    'on-page-connector',
    'off-page-connector',
    'delay',
    'merge',
    'display',
  ].map((s) => `flow.${s}`),
  geometric: [
    'polygon',
    'star',
    'arrow',
    'chevron',
    'parallelogram',
    'trapezoid',
    'cross',
    'ring',
    'callout',
  ].map((s) => `geo.${s}`),
  bpmn: [
    'task',
    'subprocess',
    'start-event',
    'intermediate-event',
    'end-event',
    'gateway-exclusive',
    'gateway-parallel',
    'gateway-inclusive',
    'data-object',
    'data-store',
    'annotation',
    'pool',
  ].map((s) => `bpmn.${s}`),
  uml: [
    'class',
    'interface',
    'actor',
    'use-case',
    'package',
    'component',
    'note',
    'state',
    'initial-node',
    'final-node',
    'fork-bar',
    'lifeline',
    'activation',
  ].map((s) => `uml.${s}`),
  network: [
    'server',
    'router',
    'switch',
    'firewall',
    'cloud',
    'database',
    'workstation',
    'laptop',
    'printer',
    'wireless-ap',
    'mobile',
  ].map((s) => `net.${s}`),
};

export default diagramDemo('A02-CATALOG', 'Shape catalog', {
  description:
    'Every built-in shape, rendered live: basic, flowchart, geometric, BPMN, UML and network. Set `shape` on a node to one of these names; the set loads on demand.',
  expected:
    'Pick a category to see its shapes. Each node is a real shape from the registry, labelled with its name.',
  controls: [
    choice('category', 'Category', 'bpmn', [...Object.keys(catalog), 'all']),
  ],
  from: (values) => {
    const names =
      values.category === 'all'
        ? Object.values(catalog).flat()
        : (catalog[String(values.category)] ?? catalog.bpmn!);
    return {
      nodes: grid(
        names.map((name) => named(name)),
        5,
        { width: 150, height: 120 },
        { width: 110, height: 80 },
      ),
    };
  },
});
