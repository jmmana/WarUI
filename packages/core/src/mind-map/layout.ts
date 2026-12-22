/** Places the topics of a mind map: a tidy tree that grows sideways or downwards. */
import { getSafeColor } from './colors.js';
import type { WarMindMapLayout, WarMindMapTopic } from './types.js';

export type MindMapSide = 'root' | 'right' | 'left' | 'down';

export interface MindMapSize {
  width: number;
  height: number;
}

export interface MindMapBox extends MindMapSize {
  x: number;
  y: number;
  /** The way the branch of this topic grows. */
  side: MindMapSide;
  depth: number;
  /** Which main branch the topic belongs to; -1 for the central topic. */
  branch: number;
  parentId: string | undefined;
  /** The colour set on the topic or inherited from an ancestor. */
  color: string | undefined;
}

export interface MindMapPlacement {
  /** Every visible topic, parents before children. */
  boxes: Map<string, MindMapBox>;
  width: number;
  height: number;
}

export interface MindMapLayoutOptions {
  layout: WarMindMapLayout;
  /** Mirrors the picture for right-to-left pages. */
  isRtl?: boolean;
  getSize: (id: string) => MindMapSize;
}

const LEVEL_GAP = 56;
const SIBLING_GAP = 12;
const PADDING = 24;

/** The children that are drawn. */
export function getShownChildren(topic: WarMindMapTopic): WarMindMapTopic[] {
  return topic.collapsed ? [] : (topic.children ?? []);
}

/**
 * Sizes along the growing axis (`main`) and across it, for one side of the map.
 */
class Grower {
  readonly #spans = new Map<string, number>();

  constructor(
    private readonly side: MindMapSide,
    private readonly o: MindMapLayoutOptions,
    private readonly boxes: Map<string, MindMapBox>,
  ) {}

  #main(size: MindMapSize): number {
    return this.side === 'down' ? size.height : size.width;
  }

  #cross(size: MindMapSize): number {
    return this.side === 'down' ? size.width : size.height;
  }

  /** The room a subtree needs across the growing axis. */
  span(topic: WarMindMapTopic): number {
    let span = this.#spans.get(topic.id);
    if (span === undefined) {
      span = Math.max(
        this.#cross(this.o.getSize(topic.id)),
        this.total(getShownChildren(topic)),
      );
      this.#spans.set(topic.id, span);
    }
    return span;
  }

  total(topics: readonly WarMindMapTopic[]): number {
    const sum = topics.reduce((all, topic) => all + this.span(topic), 0);
    return sum + Math.max(0, topics.length - 1) * SIBLING_GAP;
  }

  /** Places the children of a placed topic, centred on it. */
  grow(
    topics: readonly WarMindMapTopic[],
    parent: WarMindMapTopic,
    branchOf: (index: number) => number,
  ): void {
    const box = this.boxes.get(parent.id)!;
    const down = this.side === 'down';
    const forward = down ? box.y + box.height : box.x + box.width;
    const backward = box.x;
    const centre = down ? box.x + box.width / 2 : box.y + box.height / 2;
    let at = centre - this.total(topics) / 2;
    topics.forEach((topic, index) => {
      const size = this.o.getSize(topic.id);
      const across = at + this.span(topic) / 2 - this.#cross(size) / 2;
      const main =
        this.side === 'left'
          ? backward - LEVEL_GAP - this.#main(size)
          : forward + LEVEL_GAP;
      this.boxes.set(topic.id, {
        ...size,
        x: down ? across : main,
        y: down ? main : across,
        side: this.side,
        depth: box.depth + 1,
        branch: branchOf(index),
        parentId: parent.id,
        color: getSafeColor(topic.color) ?? box.color,
      });
      this.grow(getShownChildren(topic), topic, () => branchOf(index));
      at += this.span(topic) + SIBLING_GAP;
    });
  }
}

/** Splits the main branches into the sides the layout uses. */
function listSides(
  root: WarMindMapTopic,
  layout: WarMindMapLayout,
): [MindMapSide, WarMindMapTopic[], number][] {
  const all = getShownChildren(root);
  if (layout !== 'both') return [[layout, all, 0]];
  const half = Math.ceil(all.length / 2);
  return [
    ['right', all.slice(0, half), 0],
    ['left', all.slice(half), half],
  ];
}

/** Moves the picture to the origin, mirroring it for right-to-left. */
function normalize(
  boxes: Map<string, MindMapBox>,
  isRtl: boolean,
): MindMapPlacement {
  const all = [...boxes.values()];
  if (isRtl)
    for (const box of all) {
      box.x = -box.x - box.width;
      if (box.side === 'left') box.side = 'right';
      else if (box.side === 'right') box.side = 'left';
    }
  const left = Math.min(...all.map((box) => box.x)) - PADDING;
  const top = Math.min(...all.map((box) => box.y)) - PADDING;
  let width = 0;
  let height = 0;
  for (const box of all) {
    box.x = Math.round(box.x - left);
    box.y = Math.round(box.y - top);
    width = Math.max(width, box.x + box.width + PADDING);
    height = Math.max(height, box.y + box.height + PADDING);
  }
  return { boxes, width, height };
}

/** The position of every visible topic. */
export function layoutMindMap(
  root: WarMindMapTopic,
  options: MindMapLayoutOptions,
): MindMapPlacement {
  const size = options.getSize(root.id);
  const boxes = new Map<string, MindMapBox>([
    [
      root.id,
      {
        ...size,
        x: 0,
        y: 0,
        side: 'root',
        depth: 0,
        branch: -1,
        parentId: undefined,
        color: getSafeColor(root.color),
      },
    ],
  ]);
  for (const [side, topics, first] of listSides(root, options.layout))
    new Grower(side, options, boxes).grow(topics, root, (i) => first + i);
  return normalize(boxes, Boolean(options.isRtl));
}

/** The curve from a parent to a child. */
export function getBranchPath(parent: MindMapBox, child: MindMapBox): string {
  if (child.side === 'down') {
    const x1 = parent.x + parent.width / 2;
    const y1 = parent.y + parent.height;
    const x2 = child.x + child.width / 2;
    const middle = (y1 + child.y) / 2;
    return `M${x1} ${y1}C${x1} ${middle} ${x2} ${middle} ${x2} ${child.y}`;
  }
  const forward = child.side === 'right';
  const x1 = forward ? parent.x + parent.width : parent.x;
  const x2 = forward ? child.x : child.x + child.width;
  const y1 = parent.y + parent.height / 2;
  const y2 = child.y + child.height / 2;
  const middle = (x1 + x2) / 2;
  return `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`;
}
