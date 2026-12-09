import type { DiagramRect } from './model.js';
import type {
  DiagramShapeDefinition,
  DiagramShapeParam,
  DiagramShapeSet,
} from './shapes.js';
import { ellipsePath, ellipsePoints, polygonPath } from './shape-helpers.js';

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
  meta: { category: 'geometric', keywords, description },
});

const param = (
  description: string,
  defaultValue: number,
  min: number,
  max: number,
  step: number,
): DiagramShapeParam => ({
  default: defaultValue,
  min,
  max,
  step,
  description,
});

const inner = (width: number, height: number, ratio: number) =>
  region(
    (width * (1 - ratio)) / 2,
    (height * (1 - ratio)) / 2,
    width * ratio,
    height * ratio,
  );

/** Geometric shapes with named numeric parameters. */
export const geometricDiagramShapes: DiagramShapeSet = {
  'geo.polygon': shape('Regular polygon.', ['hexagon', 'pentagon', 'octagon'], {
    params: { sides: param('Number of sides.', 6, 3, 24, 1) },
    geometry: ({ width, height, params }) =>
      polygonPath(ellipsePoints(width, height, Math.round(params.sides!))),
    textRegion: ({ width, height }) => inner(width, height, 0.6),
  }),
  'geo.star': shape('Star.', ['badge', 'favourite', 'rating'], {
    params: {
      points: param('Number of points.', 5, 3, 24, 1),
      innerRatio: param(
        'Inner radius as a share of the outer radius.',
        0.45,
        0.1,
        0.95,
        0.05,
      ),
    },
    geometry: ({ width, height, params }) =>
      polygonPath(
        ellipsePoints(width, height, Math.round(params.points!) * 2, (index) =>
          index % 2 ? params.innerRatio! : 1,
        ),
      ),
    textRegion: ({ width, height, params }) =>
      inner(width, height, params.innerRatio! * 0.9),
  }),
  'geo.arrow': shape('Block arrow pointing right.', ['direction', 'next'], {
    params: {
      headLength: param(
        'Head length as a share of the width.',
        0.4,
        0.1,
        0.9,
        0.05,
      ),
      shaftWidth: param(
        'Shaft thickness as a share of the height.',
        0.5,
        0.1,
        1,
        0.05,
      ),
    },
    geometry: ({ width, height, params }) => {
      const head = width * (1 - params.headLength!);
      const top = (height * (1 - params.shaftWidth!)) / 2;
      return polygonPath([
        [0, top],
        [head, top],
        [head, 0],
        [width, height / 2],
        [head, height],
        [head, height - top],
        [0, height - top],
      ]);
    },
    textRegion: ({ width, height, params }) => {
      const top = (height * (1 - params.shaftWidth!)) / 2;
      return region(
        0,
        top,
        width * (1 - params.headLength! / 2),
        height - top * 2,
      );
    },
  }),
  'geo.chevron': shape('Chevron pointing right.', ['step', 'progress'], {
    params: {
      depth: param(
        'Depth of the point as a share of the width.',
        0.3,
        0,
        0.9,
        0.05,
      ),
    },
    geometry: ({ width, height, params }) => {
      const depth = width * params.depth!;
      return polygonPath([
        [0, 0],
        [width - depth, 0],
        [width, height / 2],
        [width - depth, height],
        [0, height],
        [depth, height / 2],
      ]);
    },
    textRegion: ({ width, height, params }) => {
      const depth = width * params.depth!;
      return region(depth, 0, Math.max(0, width - depth * 2), height);
    },
  }),
  'geo.parallelogram': shape('Parallelogram.', ['skew', 'slanted'], {
    params: {
      skew: param(
        'Slant as a share of the width; negative leans left.',
        0.2,
        -0.9,
        0.9,
        0.05,
      ),
    },
    geometry: ({ width, height, params }) => {
      const skew = Math.abs(params.skew!) * width;
      return params.skew! >= 0
        ? polygonPath([
            [skew, 0],
            [width, 0],
            [width - skew, height],
            [0, height],
          ])
        : polygonPath([
            [0, 0],
            [width - skew, 0],
            [width, height],
            [skew, height],
          ]);
    },
    textRegion: ({ width, height, params }) => {
      const skew = Math.abs(params.skew!) * width;
      return region(skew, 0, Math.max(0, width - skew * 2), height);
    },
  }),
  'geo.trapezoid': shape('Trapezoid.', ['funnel'], {
    params: {
      inset: param(
        'Inset of the top side as a share of the width.',
        0.2,
        0,
        0.5,
        0.05,
      ),
    },
    geometry: ({ width, height, params }) => {
      const inset = width * params.inset!;
      return polygonPath([
        [inset, 0],
        [width - inset, 0],
        [width, height],
        [0, height],
      ]);
    },
    textRegion: ({ width, height, params }) => {
      const inset = width * params.inset!;
      return region(inset, 0, width - inset * 2, height);
    },
  }),
  'geo.cross': shape('Cross.', ['plus', 'add', 'medical'], {
    params: {
      thickness: param(
        'Arm thickness as a share of the size.',
        0.34,
        0.05,
        1,
        0.01,
      ),
    },
    geometry: ({ width, height, params }) => {
      const x = (width * (1 - params.thickness!)) / 2;
      const y = (height * (1 - params.thickness!)) / 2;
      return polygonPath([
        [x, 0],
        [width - x, 0],
        [width - x, y],
        [width, y],
        [width, height - y],
        [width - x, height - y],
        [width - x, height],
        [x, height],
        [x, height - y],
        [0, height - y],
        [0, y],
        [x, y],
      ]);
    },
    textRegion: ({ width, height, params }) => {
      const y = (height * (1 - params.thickness!)) / 2;
      return region(0, y, width, height - y * 2);
    },
  }),
  'geo.ring': shape('Ring.', ['donut', 'circle', 'hole'], {
    params: {
      innerRatio: param(
        'Size of the hole as a share of the ring.',
        0.6,
        0.05,
        0.95,
        0.05,
      ),
    },
    geometry: ({ width, height, params }) =>
      ellipsePath(width / 2, height / 2, width / 2, height / 2) +
      ellipsePath(
        width / 2,
        height / 2,
        (width / 2) * params.innerRatio!,
        (height / 2) * params.innerRatio!,
        true,
      ),
    textRegion: ({ width, height, params }) =>
      inner(width, height, params.innerRatio! * Math.SQRT1_2),
  }),
  'geo.callout': shape(
    'Speech bubble with a tail.',
    ['bubble', 'comment', 'note'],
    {
      params: {
        tailPosition: param(
          'Position of the tail along the bottom.',
          0.25,
          0.05,
          0.95,
          0.05,
        ),
        tailSize: param(
          'Height of the tail as a share of the height.',
          0.25,
          0.05,
          0.5,
          0.05,
        ),
      },
      geometry: ({ width, height, params }) => {
        const body = height * (1 - params.tailSize!);
        const base = Math.min(width * 0.2, body);
        const from = Math.max(
          0,
          Math.min(width - base, width * params.tailPosition! - base / 2),
        );
        return polygonPath([
          [0, 0],
          [width, 0],
          [width, body],
          [from + base, body],
          [from, height],
          [from, body],
          [0, body],
        ]);
      },
      textRegion: ({ width, height, params }) =>
        region(0, 0, width, height * (1 - params.tailSize!)),
    },
  ),
};
