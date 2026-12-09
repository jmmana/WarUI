import type { DiagramRect } from './model.js';

export type DiagramLabelAnchor =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right'
  | 'outside-above'
  | 'outside-below'
  | 'outside-left'
  | 'outside-right'
  | 'outside-top-left'
  | 'outside-top-right'
  | 'outside-bottom-left'
  | 'outside-bottom-right';

export interface DiagramLabelStyle {
  /** Text colour, any CSS colour. */
  color?: string;
  /** Pill background; omit for plain text. */
  background?: string;
  fontSize?: number;
  fontWeight?: number | string;
}

/** One text of a node. A node can carry any number, each with its own anchor and style. */
export interface DiagramNodeLabel {
  /** Unique within the node. */
  id: string;
  text: string;
  anchor?: DiagramLabelAnchor;
  offset?: { x?: number; y?: number };
  style?: DiagramLabelStyle;
  /** `false` hides the label from rendering and from the accessibility tree. */
  visible?: boolean;
  /** The primary label supplies the accessible name; the others the description. */
  primary?: boolean;
}

export interface DiagramLabelPlacement {
  x: number;
  y: number;
  textAnchor: 'start' | 'middle' | 'end';
  baseline: 'hanging' | 'middle' | 'text-bottom';
}

const GAP = 6;

/** Absolute position of a label relative to the node bounds, so it follows resizes. */
export function placeDiagramLabel(
  bounds: DiagramRect,
  label: Pick<DiagramNodeLabel, 'anchor' | 'offset'>,
): DiagramLabelPlacement {
  const { x, y, width, height } = bounds;
  const anchor = label.anchor ?? 'center';
  const left = x + GAP;
  const right = x + width - GAP;
  const midX = x + width / 2;
  const midY = y + height / 2;
  const table: Record<DiagramLabelAnchor, DiagramLabelPlacement> = {
    'top-left': { x: left, y: y + GAP, textAnchor: 'start', baseline: 'hanging' },
    top: { x: midX, y: y + GAP, textAnchor: 'middle', baseline: 'hanging' },
    'top-right': { x: right, y: y + GAP, textAnchor: 'end', baseline: 'hanging' },
    left: { x: left, y: midY, textAnchor: 'start', baseline: 'middle' },
    center: { x: midX, y: midY, textAnchor: 'middle', baseline: 'middle' },
    right: { x: right, y: midY, textAnchor: 'end', baseline: 'middle' },
    'bottom-left': { x: left, y: y + height - GAP, textAnchor: 'start', baseline: 'text-bottom' },
    bottom: { x: midX, y: y + height - GAP, textAnchor: 'middle', baseline: 'text-bottom' },
    'bottom-right': { x: right, y: y + height - GAP, textAnchor: 'end', baseline: 'text-bottom' },
    'outside-above': { x: midX, y: y - GAP, textAnchor: 'middle', baseline: 'text-bottom' },
    'outside-below': { x: midX, y: y + height + GAP, textAnchor: 'middle', baseline: 'hanging' },
    'outside-left': { x: x - GAP, y: midY, textAnchor: 'end', baseline: 'middle' },
    'outside-right': { x: x + width + GAP, y: midY, textAnchor: 'start', baseline: 'middle' },
    'outside-top-left': { x: x, y: y - GAP, textAnchor: 'start', baseline: 'text-bottom' },
    'outside-top-right': { x: x + width, y: y - GAP, textAnchor: 'end', baseline: 'text-bottom' },
    'outside-bottom-left': { x: x, y: y + height + GAP, textAnchor: 'start', baseline: 'hanging' },
    'outside-bottom-right': { x: x + width, y: y + height + GAP, textAnchor: 'end', baseline: 'hanging' },
  };
  const base = table[anchor] ?? table.center;
  return {
    ...base,
    x: base.x + (label.offset?.x ?? 0),
    y: base.y + (label.offset?.y ?? 0),
  };
}

/**
 * Labels of a node: `labels[]` when present, otherwise the singular
 * `data.label` shorthand as `labels[0]`. Duplicate ids keep the first.
 */
export function diagramNodeLabels(node: {
  labels?: readonly DiagramNodeLabel[];
  data?: Record<string, unknown>;
}): DiagramNodeLabel[] {
  const list = [...(node.labels ?? [])];
  const shorthand = node.data?.label;
  if (!list.length && typeof shorthand === 'string')
    list.push({ id: 'label', text: shorthand, primary: true });
  const seen = new Set<string>();
  return list.filter((l) => !seen.has(l.id) && !!seen.add(l.id));
}

/** Finds one label by its stable id. */
export function getDiagramLabel(
  node: Parameters<typeof diagramNodeLabels>[0],
  id: string,
): DiagramNodeLabel | undefined {
  return diagramNodeLabels(node).find((l) => l.id === id);
}

/** Accessible name and description composed from the visible labels. */
export function diagramLabelAccessibility(
  node: Parameters<typeof diagramNodeLabels>[0],
): { name?: string; description?: string } {
  const visible = diagramNodeLabels(node).filter((l) => l.visible !== false);
  const primary = visible.find((l) => l.primary) ?? visible[0];
  const rest = visible.filter((l) => l !== primary).map((l) => l.text);
  return {
    name: primary?.text,
    description: rest.length ? rest.join(', ') : undefined,
  };
}

/** Rough pill width for a label, used for badge backgrounds. */
export function estimateDiagramLabelWidth(label: DiagramNodeLabel): number {
  return Math.ceil(label.text.length * (label.style?.fontSize ?? 11) * 0.6) + 10;
}
