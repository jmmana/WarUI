/** Painting one connector of the canvas renderer. */
import { getBrush, type Palette } from './gantt-link-brush.js';
import { formatLagText } from './gantt-link-label.js';
import { getMarkedLinks } from './gantt-link-issues.js';
import { getSurface } from './gantt-link-surface.js';
import { formatViolation } from './gantt-link-violations.js';
import type { computeShape, ShownLink } from './gantt-link-view.js';
import type { GanttView } from './gantt-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

type Shape = ReturnType<typeof computeShape>;

export interface Item {
  shown: ShownLink;
  id: string;
  shape: Shape;
  path?: Path2D;
}

export interface Drawing {
  view: GanttView;
  items: Item[];
  box: { left: number; top: number; width: number; height: number };
  started: number;
  total: number;
}

/** The words and signs on one line. */
function renderNotes(
  context: CanvasRenderingContext2D,
  { view }: Drawing,
  { shown, shape }: Item,
  palette: Palette,
): void {
  const { host } = view;
  const { dependency } = shown.link;
  const at = Math.floor((shape.points.length - 1) / 2);
  const [a, b] = [shape.points[at]!, shape.points[at + 1]!];
  const [x, y] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
  let text = '';
  if (shown.merged && host.showMergedLinkCount)
    text = view.fmt.number(shown.merged.length);
  else if (host.showLagLabels && Number(dependency.lag))
    text = formatLagText(view, dependency);
  if (formatViolation(host, shown.link)) text = `\u26a0 ${text}`.trim();
  if (!text) return;
  context.save();
  context.globalAlpha = 1;
  context.translate(x, y);
  if (view.rtl) context.scale(-1, 1);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineWidth = 3;
  context.setLineDash([]);
  context.strokeStyle = palette.surface;
  context.strokeText(text, 0, 0);
  context.fillStyle = palette.text;
  context.fillText(text, 0, 0);
  context.restore();
}

/** One connector: its line, its arrowhead and its words. */
export function renderItem(
  context: CanvasRenderingContext2D,
  drawing: Drawing,
  item: Item,
  palette: Palette,
): void {
  const { host } = drawing.view;
  const { link } = item.shown;
  const marks = getSurface(host).marks;
  const critical = host.critical?.critical;
  const ends = `${item.shown.from.node.id}>${item.shown.to.node.id}`;
  const brush = getBrush(palette, link.type, {
    isCritical: !!critical?.has(link.from.id) && critical.has(link.to.id),
    isSelected: host.linkSelection && host.selectedLinkId === item.id,
    isWarning:
      'isLoop' in link ||
      getMarkedLinks(host).has(link.dependency) ||
      !!formatViolation(host, link),
    mark: marks?.lines.get(ends),
    isDimmed: !!marks?.isDimmed,
  });
  item.path ??= new Path2D(item.shape.path);
  context.globalAlpha = brush.alpha;
  context.strokeStyle = context.fillStyle = brush.color;
  context.lineWidth = brush.width;
  context.setLineDash(brush.dash);
  context.stroke(item.path);
  const corners = item.shape.head.split(' ').map((pair) => pair.split(','));
  context.beginPath();
  for (const [x, y] of corners) context.lineTo(Number(x), Number(y));
  context.fill();
  renderNotes(context, drawing, item, palette);
}

/** Sizes the canvas for the screen and puts its origin on the timeline's. */
export function createContext(
  host: WarGanttChart,
  canvas: HTMLCanvasElement,
  { box }: Drawing,
): CanvasRenderingContext2D | null {
  const context = canvas.getContext('2d');
  const ratio = host.ownerDocument.defaultView!.devicePixelRatio || 1;
  const [width, height] = [box.width * ratio, box.height * ratio];
  // Setting the size clears the canvas and lets go of the old pixels.
  canvas.width = width;
  canvas.height = height;
  context?.setTransform(
    ratio,
    0,
    0,
    ratio,
    -box.left * ratio,
    -box.top * ratio,
  );
  return context;
}
