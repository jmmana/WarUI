import type { DiagramRect } from './model.js';
import type {
  DiagramShapeContext as C,
  DiagramShapeDefinition,
  DiagramShapeSet,
} from './shapes.js';
import {
  ellipsePath,
  n,
  polygonPath,
  roundedRectPath,
} from './shape-helpers.js';

const region = (x: number, y: number, w: number, h: number): DiagramRect => ({
  x,
  y,
  width: Math.max(0, w),
  height: Math.max(0, h),
});

const make =
  (category: string) =>
  (
    description: string,
    keywords: string[],
    definition: Omit<DiagramShapeDefinition, 'meta'>,
  ): DiagramShapeDefinition => ({
    ...definition,
    meta: { category, keywords, description },
  });

const bpmn = make('bpmn');
const uml = make('uml');
const network = make('network');

const diamond = ({ width: w, height: h }: C) =>
  polygonPath([
    [w / 2, 0],
    [w, h / 2],
    [w / 2, h],
    [0, h / 2],
  ]);
const circle = ({ width: w, height: h }: C) =>
  ellipsePath(w / 2, h / 2, w / 2, h / 2);
const inset = ({ width: w, height: h }: C, ratio: number) =>
  region(w * ratio, h * ratio, w * (1 - 2 * ratio), h * (1 - 2 * ratio));
const cross = (w: number, h: number, r: number) =>
  `M${n(w / 2)} ${n(h * r)}L${n(w / 2)} ${n(h * (1 - r))}M${n(w * r)} ${n(h / 2)}L${n(w * (1 - r))} ${n(h / 2)}`;

/** Business process notation symbols, drawn from the common meaning of each symbol. */
export const bpmnDiagramShapes: DiagramShapeSet = {
  'bpmn.task': bpmn('An atomic unit of work.', ['activity', 'step'], {
    geometry: ({ width, height }) =>
      roundedRectPath(width, height, [10, 10, 10, 10]),
  }),
  'bpmn.subprocess': bpmn(
    'A collapsed sub-process with a plus marker.',
    ['collapsed', 'activity'],
    {
      geometry: ({ width, height }) =>
        roundedRectPath(width, height, [10, 10, 10, 10]),
      decoration: ({ width, height }) => {
        const x = width / 2;
        const y = height - 12;
        return `M${n(x - 6)} ${n(y - 6)}h12v12h-12ZM${n(x)} ${n(y - 3)}v6M${n(x - 3)} ${n(y)}h6`;
      },
      textRegion: ({ width, height }) => region(4, 4, width - 8, height - 22),
    },
  ),
  'bpmn.start-event': bpmn('Where a process starts.', ['event', 'begin'], {
    geometry: circle,
    textRegion: (c) => inset(c, 0.2),
  }),
  'bpmn.intermediate-event': bpmn(
    'Something that happens during a process.',
    ['event', 'catch'],
    {
      geometry: circle,
      decoration: ({ width: w, height: h }) =>
        ellipsePath(w / 2, h / 2, w / 2 - 4, h / 2 - 4),
      textRegion: (c) => inset(c, 0.25),
    },
  ),
  'bpmn.end-event': bpmn(
    'Where a process ends (thick outline).',
    ['event', 'finish'],
    {
      geometry: circle,
      defaultStyle: { strokeWidth: 4 },
      textRegion: (c) => inset(c, 0.2),
    },
  ),
  'bpmn.gateway-exclusive': bpmn(
    'Exclusive (XOR) gateway.',
    ['decision', 'xor'],
    {
      geometry: diamond,
      decoration: ({ width: w, height: h }) =>
        `M${n(w * 0.35)} ${n(h * 0.35)}L${n(w * 0.65)} ${n(h * 0.65)}M${n(w * 0.65)} ${n(h * 0.35)}L${n(w * 0.35)} ${n(h * 0.65)}`,
      textRegion: (c) => inset(c, 0.3),
    },
  ),
  'bpmn.gateway-parallel': bpmn(
    'Parallel (AND) gateway.',
    ['fork', 'join', 'and'],
    {
      geometry: diamond,
      decoration: ({ width: w, height: h }) => cross(w, h, 0.3),
      textRegion: (c) => inset(c, 0.3),
    },
  ),
  'bpmn.gateway-inclusive': bpmn('Inclusive (OR) gateway.', ['or'], {
    geometry: diamond,
    decoration: ({ width: w, height: h }) =>
      ellipsePath(w / 2, h / 2, w * 0.18, h * 0.18),
    textRegion: (c) => inset(c, 0.3),
  }),
  'bpmn.data-object': bpmn(
    'A data object (page with a folded corner).',
    ['document', 'artifact'],
    {
      geometry: ({ width: w, height: h }) => {
        const f = Math.min(w, h) * 0.25;
        return polygonPath([
          [0, 0],
          [w - f, 0],
          [w, f],
          [w, h],
          [0, h],
        ]);
      },
      decoration: ({ width: w, height: h }) => {
        const f = Math.min(w, h) * 0.25;
        return `M${n(w - f)} 0L${n(w - f)} ${n(f)}L${n(w)} ${n(f)}`;
      },
    },
  ),
  'bpmn.data-store': bpmn('A data store (cylinder).', ['database', 'storage'], {
    geometry: ({ width: w, height: h }) => {
      const e = Math.min(h * 0.2, 14);
      return `M0 ${n(e)}A${n(w / 2)} ${n(e)} 0 0 1 ${n(w)} ${n(e)}L${n(w)} ${n(h - e)}A${n(w / 2)} ${n(e)} 0 0 1 0 ${n(h - e)}Z`;
    },
    decoration: ({ width: w, height: h }) => {
      const e = Math.min(h * 0.2, 14);
      return `M0 ${n(e)}A${n(w / 2)} ${n(e)} 0 0 0 ${n(w)} ${n(e)}`;
    },
  }),
  'bpmn.annotation': bpmn('A text annotation bracket.', ['note', 'comment'], {
    geometry: ({ width: w, height: h }) =>
      polygonPath([
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ]),
    defaultStyle: { fill: 'none' },
  }),
  'bpmn.pool': bpmn('A pool or lane with a title band.', ['swimlane', 'lane'], {
    geometry: ({ width, height }) => roundedRectPath(width, height),
    decoration: ({ height }) => `M24 0L24 ${n(height)}`,
    textRegion: ({ width, height }) => region(28, 0, width - 32, height),
  }),
};

/** UML symbols for class, use-case, component and state diagrams. */
export const umlDiagramShapes: DiagramShapeSet = {
  'uml.class': uml(
    'A class box with name, attribute and operation compartments.',
    ['classifier', 'object'],
    {
      geometry: ({ width, height }) => roundedRectPath(width, height),
      decoration: ({ width, height }) =>
        `M0 ${n(height * 0.3)}L${n(width)} ${n(height * 0.3)}M0 ${n(height * 0.65)}L${n(width)} ${n(height * 0.65)}`,
      textRegion: ({ width, height }) => region(4, 0, width - 8, height * 0.3),
    },
  ),
  'uml.interface': uml(
    'An interface box with two compartments.',
    ['contract'],
    {
      geometry: ({ width, height }) => roundedRectPath(width, height),
      decoration: ({ width, height }) =>
        `M0 ${n(height * 0.35)}L${n(width)} ${n(height * 0.35)}`,
      textRegion: ({ width, height }) => region(4, 0, width - 8, height * 0.35),
    },
  ),
  'uml.actor': uml('A stick figure actor.', ['person', 'user'], {
    geometry: ({ width: w, height: h }) =>
      ellipsePath(w / 2, h * 0.14, Math.min(w, h) * 0.14, h * 0.12),
    decoration: ({ width: w, height: h }) =>
      `M${n(w / 2)} ${n(h * 0.26)}L${n(w / 2)} ${n(h * 0.62)}M${n(w * 0.2)} ${n(h * 0.4)}L${n(w * 0.8)} ${n(h * 0.4)}M${n(w / 2)} ${n(h * 0.62)}L${n(w * 0.25)} ${n(h * 0.92)}M${n(w / 2)} ${n(h * 0.62)}L${n(w * 0.75)} ${n(h * 0.92)}`,
    textRegion: ({ width, height }) =>
      region(0, height * 0.9, width, height * 0.1),
  }),
  'uml.use-case': uml('A use case ellipse.', ['usecase', 'behaviour'], {
    geometry: circle,
    textRegion: (c) => inset(c, 0.15),
  }),
  'uml.package': uml('A package with a tab.', ['namespace', 'folder'], {
    geometry: ({ width: w, height: h }) =>
      polygonPath([
        [0, 0],
        [w * 0.4, 0],
        [w * 0.4, h * 0.14],
        [w, h * 0.14],
        [w, h],
        [0, h],
      ]),
    textRegion: ({ width, height }) =>
      region(4, height * 0.16, width - 8, height * 0.8),
  }),
  'uml.component': uml('A component with two tabs.', ['module'], {
    geometry: ({ width, height }) => roundedRectPath(width, height),
    decoration: ({ width: w, height: h }) => {
      const x = w - 18;
      return `M${n(x)} ${n(h * 0.2)}h10v8h-10ZM${n(x)} ${n(h * 0.4)}h10v8h-10Z`;
    },
    textRegion: ({ width, height }) => region(4, 4, width - 28, height - 8),
  }),
  'uml.note': uml('A note with a folded corner.', ['comment', 'annotation'], {
    geometry: ({ width: w, height: h }) =>
      polygonPath([
        [0, 0],
        [w - 14, 0],
        [w, 14],
        [w, h],
        [0, h],
      ]),
    decoration: ({ width: w }) => `M${n(w - 14)} 0L${n(w - 14)} 14L${n(w)} 14`,
  }),
  'uml.state': uml('A state (rounded rectangle).', ['statechart'], {
    geometry: ({ width, height }) =>
      roundedRectPath(width, height, [14, 14, 14, 14]),
  }),
  'uml.initial-node': uml('Initial pseudo-state (filled circle).', ['start'], {
    geometry: circle,
    defaultStyle: { fill: 'var(--war-color-on-surface)' },
  }),
  'uml.final-node': uml('Final state (circle with a dot).', ['end', 'stop'], {
    geometry: circle,
    decoration: ({ width: w, height: h }) =>
      ellipsePath(w / 2, h / 2, w * 0.28, h * 0.28),
  }),
  'uml.fork-bar': uml('Fork or join bar.', ['synchronisation'], {
    geometry: ({ width, height }) => roundedRectPath(width, height),
    defaultStyle: { fill: 'var(--war-color-on-surface)' },
  }),
  'uml.lifeline': uml(
    'A sequence diagram lifeline head with a dashed line.',
    ['sequence', 'participant'],
    {
      geometry: ({ width, height }) =>
        roundedRectPath(width, Math.min(height, 36)),
      decoration: ({ width: w, height: h }) =>
        `M${n(w / 2)} 36L${n(w / 2)} ${n(h)}`,
      textRegion: ({ width }) => region(0, 0, width, 36),
    },
  ),
  'uml.activation': uml('An activation bar on a lifeline.', ['execution'], {
    geometry: ({ width, height }) => roundedRectPath(width, height),
  }),
};

/** Network topology icons built from simple outlines. */
export const networkDiagramShapes: DiagramShapeSet = {
  'net.server': network('A rack server.', ['host', 'machine'], {
    geometry: ({ width, height }) =>
      roundedRectPath(width, height, [6, 6, 6, 6]),
    decoration: ({ width: w, height: h }) =>
      `M0 ${n(h / 3)}L${n(w)} ${n(h / 3)}M0 ${n((2 * h) / 3)}L${n(w)} ${n((2 * h) / 3)}M${n(w * 0.1)} ${n(h / 6)}h${n(w * 0.1)}M${n(w * 0.1)} ${n(h / 2)}h${n(w * 0.1)}M${n(w * 0.1)} ${n((5 * h) / 6)}h${n(w * 0.1)}`,
    textRegion: ({ width, height }) =>
      region(width * 0.3, 0, width * 0.65, height),
  }),
  'net.router': network('A router (rounded box with arrows).', ['gateway'], {
    geometry: ({ width: w, height: h }) =>
      ellipsePath(w / 2, h / 2, w / 2, h / 2),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.25)} ${n(h / 2)}L${n(w * 0.75)} ${n(h / 2)}M${n(w / 2)} ${n(h * 0.25)}L${n(w / 2)} ${n(h * 0.75)}`,
    textRegion: (c) => inset(c, 0.3),
  }),
  'net.switch': network('A network switch.', ['hub'], {
    geometry: ({ width, height }) =>
      roundedRectPath(width, height, [4, 4, 4, 4]),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.15)} ${n(h * 0.4)}L${n(w * 0.85)} ${n(h * 0.4)}M${n(w * 0.15)} ${n(h * 0.6)}L${n(w * 0.85)} ${n(h * 0.6)}`,
    textRegion: ({ width, height }) =>
      region(0, height * 0.65, width, height * 0.35),
  }),
  'net.firewall': network('A firewall (brick wall).', ['security'], {
    geometry: ({ width, height }) => roundedRectPath(width, height),
    decoration: ({ width: w, height: h }) =>
      `M0 ${n(h / 3)}L${n(w)} ${n(h / 3)}M0 ${n((2 * h) / 3)}L${n(w)} ${n((2 * h) / 3)}M${n(w / 2)} 0L${n(w / 2)} ${n(h / 3)}M${n(w / 4)} ${n(h / 3)}L${n(w / 4)} ${n((2 * h) / 3)}M${n((3 * w) / 4)} ${n(h / 3)}L${n((3 * w) / 4)} ${n((2 * h) / 3)}M${n(w / 2)} ${n((2 * h) / 3)}L${n(w / 2)} ${n(h)}`,
  }),
  'net.cloud': network(
    'A cloud (internet or cloud service).',
    ['internet', 'wan'],
    {
      geometry: ({ width: w, height: h }) =>
        `M${n(w * 0.25)} ${n(h * 0.85)}A${n(w * 0.2)} ${n(h * 0.3)} 0 0 1 ${n(w * 0.22)} ${n(h * 0.45)}A${n(w * 0.22)} ${n(h * 0.3)} 0 0 1 ${n(w * 0.5)} ${n(h * 0.2)}A${n(w * 0.22)} ${n(h * 0.25)} 0 0 1 ${n(w * 0.78)} ${n(h * 0.45)}A${n(w * 0.2)} ${n(h * 0.28)} 0 0 1 ${n(w * 0.75)} ${n(h * 0.85)}Z`,
      textRegion: ({ width, height }) =>
        region(width * 0.2, height * 0.35, width * 0.6, height * 0.4),
    },
  ),
  'net.database': network('A database cylinder.', ['storage', 'sql'], {
    geometry: ({ width: w, height: h }) => {
      const e = Math.min(h * 0.18, 16);
      return `M0 ${n(e)}A${n(w / 2)} ${n(e)} 0 0 1 ${n(w)} ${n(e)}L${n(w)} ${n(h - e)}A${n(w / 2)} ${n(e)} 0 0 1 0 ${n(h - e)}Z`;
    },
    decoration: ({ width: w, height: h }) => {
      const e = Math.min(h * 0.18, 16);
      return `M0 ${n(e)}A${n(w / 2)} ${n(e)} 0 0 0 ${n(w)} ${n(e)}`;
    },
  }),
  'net.workstation': network('A desktop computer.', ['pc', 'desktop'], {
    geometry: ({ width: w, height: h }) =>
      roundedRectPath(w, h * 0.7, [4, 4, 4, 4]),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.4)} ${n(h * 0.7)}L${n(w * 0.35)} ${n(h * 0.92)}L${n(w * 0.65)} ${n(h * 0.92)}L${n(w * 0.6)} ${n(h * 0.7)}M${n(w * 0.25)} ${n(h * 0.92)}L${n(w * 0.75)} ${n(h * 0.92)}`,
    textRegion: ({ width, height }) =>
      region(4, 4, width - 8, height * 0.7 - 8),
  }),
  'net.laptop': network('A laptop.', ['notebook', 'client'], {
    geometry: ({ width: w, height: h }) =>
      roundedRectPath(w * 0.8, h * 0.65, [4, 4, 0, 0]),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.05)} ${n(h * 0.65)}L${n(w * 0.75)} ${n(h * 0.65)}L${n(w * 0.8)} ${n(h * 0.85)}L0 ${n(h * 0.85)}Z`,
    textRegion: ({ width, height }) =>
      region(4, 4, width * 0.8 - 8, height * 0.65 - 8),
  }),
  'net.printer': network('A printer.', ['output'], {
    geometry: ({ width: w, height: h }) =>
      roundedRectPath(w, h * 0.55, [6, 6, 6, 6]),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.2)} ${n(h * 0.55)}L${n(w * 0.2)} ${n(h * 0.95)}L${n(w * 0.8)} ${n(h * 0.95)}L${n(w * 0.8)} ${n(h * 0.55)}M${n(w * 0.3)} ${n(h * 0.75)}h${n(w * 0.4)}`,
  }),
  'net.wireless-ap': network('A wireless access point.', ['wifi', 'antenna'], {
    geometry: ({ width: w, height: h }) =>
      roundedRectPath(w, h * 0.4, [6, 6, 6, 6]),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.5)} ${n(h * 0.4)}L${n(w * 0.5)} ${n(h * 0.55)}M${n(w * 0.3)} ${n(h * 0.75)}A${n(w * 0.25)} ${n(h * 0.25)} 0 0 1 ${n(w * 0.7)} ${n(h * 0.75)}M${n(w * 0.4)} ${n(h * 0.9)}A${n(w * 0.12)} ${n(h * 0.12)} 0 0 1 ${n(w * 0.6)} ${n(h * 0.9)}`,
  }),
  'net.mobile': network('A phone or tablet.', ['phone', 'tablet'], {
    geometry: ({ width: w, height: h }) =>
      roundedRectPath(w * 0.5, h, [8, 8, 8, 8]),
    decoration: ({ width: w, height: h }) =>
      `M${n(w * 0.15)} ${n(h * 0.12)}L${n(w * 0.35)} ${n(h * 0.12)}M${n(w * 0.15)} ${n(h * 0.88)}L${n(w * 0.35)} ${n(h * 0.88)}`,
  }),
};
