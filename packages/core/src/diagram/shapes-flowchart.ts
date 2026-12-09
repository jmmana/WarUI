import type { DiagramRect } from './model.js';
import type {
  DiagramShapeContext,
  DiagramShapeDefinition,
  DiagramShapeSet,
} from './shapes.js';
import {
  ellipsePath,
  n,
  polygonPath,
  roundedRectPath,
} from './shape-helpers.js';

type Context = DiagramShapeContext;

const region = (
  x: number,
  y: number,
  width: number,
  height: number,
): DiagramRect => ({
  x,
  y,
  width: Math.max(0, width),
  height: Math.max(0, height),
});

const shape = (
  description: string,
  keywords: string[],
  definition: Omit<DiagramShapeDefinition, 'meta'>,
): DiagramShapeDefinition => ({
  ...definition,
  meta: { category: 'flowchart', keywords, description },
});

const pill = (
  width: number,
  height: number,
): [number, number, number, number] => {
  const radius = Math.min(width, height) / 2;
  return [radius, radius, radius, radius];
};

/** Bottom edge of a document sheet: one wave from right to left. */
const wave = (left: number, right: number, y: number, depth: number) =>
  `Q${n(left + (right - left) * 0.75)} ${n(y - depth)} ${n((left + right) / 2)} ${n(y)}T${n(left)} ${n(y)}`;

const sheetOffset = ({ width, height }: Context) =>
  Math.min(width, height) * 0.08;

/**
 * Standard flowchart symbols. The outlines are drawn here from the common
 * meaning of each symbol; no third-party geometry is used.
 */
export const flowchartDiagramShapes: DiagramShapeSet = {
  'flow.process': shape('A step or action.', ['step', 'task', 'action'], {
    geometry: ({ width, height, cornerRadius }) =>
      roundedRectPath(width, height, cornerRadius),
    cornerRadius: true,
  }),
  'flow.decision': shape(
    'A question with several outcomes.',
    ['condition', 'if', 'branch'],
    {
      geometry: ({ width, height }) =>
        polygonPath([
          [width / 2, 0],
          [width, height / 2],
          [width / 2, height],
          [0, height / 2],
        ]),
      textRegion: ({ width, height }) =>
        region(width / 4, height / 4, width / 2, height / 2),
    },
  ),
  'flow.terminator': shape(
    'Start or end of the flow.',
    ['start', 'end', 'stop'],
    {
      geometry: ({ width, height }) =>
        roundedRectPath(width, height, pill(width, height)),
      textRegion: ({ width, height }) => {
        const inset = Math.min(width, height) * 0.25;
        return region(inset, 0, width - inset * 2, height);
      },
    },
  ),
  'flow.data': shape('Input or output of data.', ['input', 'output', 'io'], {
    geometry: ({ width, height }) => {
      const skew = Math.min(width * 0.2, height * 0.5);
      return polygonPath([
        [skew, 0],
        [width, 0],
        [width - skew, height],
        [0, height],
      ]);
    },
    textRegion: ({ width, height }) => {
      const skew = Math.min(width * 0.2, height * 0.5);
      return region(skew, 0, width - skew * 2, height);
    },
  }),
  'flow.document': shape('A document or report.', ['report', 'file', 'paper'], {
    geometry: ({ width, height }) =>
      `M0 0L${n(width)} 0L${n(width)} ${n(height * 0.86)}${wave(0, width, height * 0.86, height * 0.14)}Z`,
    textRegion: ({ width, height }) => region(0, 0, width, height * 0.78),
  }),
  'flow.multi-document': shape(
    'Several documents.',
    ['reports', 'files', 'stack'],
    {
      geometry: (context) => {
        const { width, height } = context;
        const o = sheetOffset(context);
        const bottom = 2 * o + (height - 2 * o) * 0.86;
        return (
          `M0 ${n(2 * o)}L${n(o)} ${n(2 * o)}L${n(o)} ${n(o)}L${n(2 * o)} ${n(o)}L${n(2 * o)} 0` +
          `L${n(width)} 0L${n(width)} ${n(bottom - 2 * o)}L${n(width - o)} ${n(bottom - 2 * o)}` +
          `L${n(width - o)} ${n(bottom - o)}L${n(width - 2 * o)} ${n(bottom - o)}L${n(width - 2 * o)} ${n(bottom)}` +
          `${wave(0, width - 2 * o, bottom, (height - 2 * o) * 0.14)}Z`
        );
      },
      decoration: (context) => {
        const { width, height } = context;
        const o = sheetOffset(context);
        const bottom = 2 * o + (height - 2 * o) * 0.86;
        return (
          `M${n(o)} ${n(2 * o)}L${n(width - 2 * o)} ${n(2 * o)}L${n(width - 2 * o)} ${n(bottom - o)}` +
          `M${n(2 * o)} ${n(o)}L${n(width - o)} ${n(o)}L${n(width - o)} ${n(bottom - 2 * o)}`
        );
      },
      textRegion: (context) => {
        const o = sheetOffset(context);
        return region(
          0,
          2 * o,
          context.width - 2 * o,
          (context.height - 2 * o) * 0.78,
        );
      },
    },
  ),
  'flow.predefined-process': shape(
    'A process defined elsewhere.',
    ['subroutine', 'subprocess'],
    {
      geometry: ({ width, height }) => roundedRectPath(width, height),
      decoration: ({ width, height }) => {
        const inset = n(Math.min(width * 0.12, 16));
        return `M${inset} 0L${inset} ${n(height)}M${n(width - inset)} 0L${n(width - inset)} ${n(height)}`;
      },
      textRegion: ({ width, height }) => {
        const inset = Math.min(width * 0.12, 16);
        return region(inset, 0, width - inset * 2, height);
      },
    },
  ),
  'flow.manual-input': shape(
    'Data entered by a person.',
    ['keyboard', 'entry'],
    {
      geometry: ({ width, height }) =>
        polygonPath([
          [0, height * 0.25],
          [width, 0],
          [width, height],
          [0, height],
        ]),
      textRegion: ({ width, height }) =>
        region(0, height * 0.25, width, height * 0.75),
    },
  ),
  'flow.manual-operation': shape(
    'A step done by hand.',
    ['manual', 'trapezoid'],
    {
      geometry: ({ width, height }) =>
        polygonPath([
          [0, 0],
          [width, 0],
          [width * 0.85, height],
          [width * 0.15, height],
        ]),
      textRegion: ({ width, height }) =>
        region(width * 0.15, 0, width * 0.7, height),
    },
  ),
  'flow.preparation': shape(
    'Set-up before a step.',
    ['setup', 'hexagon', 'init'],
    {
      geometry: ({ width, height }) => {
        const inset = Math.min(width * 0.2, height / 2);
        return polygonPath([
          [inset, 0],
          [width - inset, 0],
          [width, height / 2],
          [width - inset, height],
          [inset, height],
          [0, height / 2],
        ]);
      },
      textRegion: ({ width, height }) => {
        const inset = Math.min(width * 0.2, height / 2);
        return region(inset, 0, width - inset * 2, height);
      },
    },
  ),
  'flow.database': shape('Stored data.', ['cylinder', 'storage', 'db'], {
    geometry: ({ width, height }) => {
      const ry = n(Math.min(height * 0.15, width * 0.25));
      const rx = n(width / 2);
      return `M0 ${ry}A${rx} ${ry} 0 0 1 ${n(width)} ${ry}L${n(width)} ${n(height - ry)}A${rx} ${ry} 0 0 1 0 ${n(height - ry)}Z`;
    },
    decoration: ({ width, height }) => {
      const ry = n(Math.min(height * 0.15, width * 0.25));
      return `M0 ${ry}A${n(width / 2)} ${ry} 0 0 0 ${n(width)} ${ry}`;
    },
    textRegion: ({ width, height }) => {
      const ry = Math.min(height * 0.15, width * 0.25);
      return region(0, ry * 2, width, height - ry * 3);
    },
  }),
  'flow.on-page-connector': shape(
    'Jump to another point of the same page.',
    ['connector', 'circle', 'link'],
    {
      geometry: ({ width, height }) => {
        const radius = Math.min(width, height) / 2;
        return ellipsePath(width / 2, height / 2, radius, radius);
      },
      textRegion: ({ width, height }) => {
        const side = Math.min(width, height) * Math.SQRT1_2;
        return region((width - side) / 2, (height - side) / 2, side, side);
      },
    },
  ),
  'flow.off-page-connector': shape(
    'Jump to another page.',
    ['connector', 'pentagon', 'page'],
    {
      geometry: ({ width, height }) =>
        polygonPath([
          [0, 0],
          [width, 0],
          [width, height * 0.6],
          [width / 2, height],
          [0, height * 0.6],
        ]),
      textRegion: ({ width, height }) => region(0, 0, width, height * 0.7),
    },
  ),
  'flow.delay': shape('A wait.', ['wait', 'pause'], {
    geometry: ({ width, height }) => {
      const radius = Math.min(height / 2, width / 2);
      return `M0 0L${n(width - radius)} 0A${n(radius)} ${n(height / 2)} 0 0 1 ${n(width - radius)} ${n(height)}L0 ${n(height)}Z`;
    },
    textRegion: ({ width, height }) =>
      region(0, 0, width - Math.min(height / 2, width / 2) * 0.4, height),
  }),
  'flow.merge': shape('Several flows become one.', ['triangle', 'join'], {
    geometry: ({ width, height }) =>
      polygonPath([
        [0, 0],
        [width, 0],
        [width / 2, height],
      ]),
    textRegion: ({ width, height }) =>
      region(width / 4, 0, width / 2, height / 2),
  }),
  'flow.display': shape(
    'Information shown to a person.',
    ['screen', 'output'],
    {
      geometry: ({ width, height }) => {
        const point = width * 0.15;
        const radius = Math.min(width * 0.15, height / 2);
        return `M${n(point)} 0L${n(width - radius)} 0A${n(radius)} ${n(height / 2)} 0 0 1 ${n(width - radius)} ${n(height)}L${n(point)} ${n(height)}L0 ${n(height / 2)}Z`;
      },
      textRegion: ({ width, height }) =>
        region(width * 0.15, 0, width * 0.72, height),
    },
  ),
};
