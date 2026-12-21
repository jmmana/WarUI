import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { diagramIconLayout,diagramImageFitRect } from '@warlockcode/warui-core/diagram/node-content';
import { normalizeDiagramDashArray,normalizeDiagramGradient,normalizeDiagramShadow,sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import type { TemplateResult } from 'lit';
import { nothing,svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import type { DiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';
import { statesOf } from './diagram-node-styles.js';

type PaintStyle = ReturnType<DiagramHost['resolveStyle']>['style'];
type PaintDefine = (key: string, build: (id: string) => TemplateResult) => string;
type PaintShadow = NonNullable<ReturnType<typeof normalizeDiagramShadow>>;

/** Makes the function that registers a shared SVG definition once. */
function makeDefiner(defs: Map<string, { id: string; template: TemplateResult }>): PaintDefine {
  return (key: string, build: (id: string) => TemplateResult) => {
    let entry = defs.get(key);
    if (!entry) {
      const id = `war-diagram-def-${defs.size}`;
      entry = { id, template: build(id) };
      defs.set(key, entry);
    }
    return `url(#${entry.id})`;
  };
}

/** Writes the fill paint of a node into the shape style; returns true for a pattern. */
function applyFill(host: DiagramHost, style: PaintStyle, shape: Record<string, string>, define: PaintDefine): boolean {
  const highContrast = host.highContrastActive;
  let patterned = false;
  let fill = style.fill;
  // Colour alone must not carry meaning in high contrast: gradients become patterns.
  if (highContrast && typeof fill === 'object' && fill.type !== 'pattern')
    fill = { type: 'pattern', pattern: 'hatch' };
  if (typeof fill === 'string') {
    const paint = sanitizeDiagramPaint(fill);
    if (paint && (!highContrast || paint === 'none')) shape.fill = paint;
    if (paint === 'none')
      shape['pointer-events'] =
        style.hitTestTransparentFill === false ? 'visibleStroke' : 'all';
  } else if (fill && fill.type === 'pattern') {
    const pattern = (host.constructor as unknown as typeof WarDiagram).patterns.get(fill.pattern);
    if (pattern) {
      const ink = highContrast ? undefined : sanitizeDiagramPaint(fill.color);
      const ground = highContrast
        ? undefined
        : sanitizeDiagramPaint(fill.background);
      const scale =
        typeof fill.scale === 'number' && fill.scale > 0
          ? Math.min(20, Math.max(0.1, fill.scale))
          : 1;
      patterned = true;
      shape.fill = define(
        `pattern|${fill.pattern}|${ink}|${ground}|${scale}`,
        (id) => svg`
          <pattern id=${id} width=${pattern.size} height=${pattern.size} patternUnits="userSpaceOnUse" patternTransform=${`scale(${scale})`}>
            <rect class="pattern-ground" width=${pattern.size} height=${pattern.size} style=${styleMap(ground ? { fill: ground } : {})}></rect>
            <path class=${`pattern-ink${pattern.filled ? ' filled' : ''}`} d=${pattern.path} style=${styleMap(ink ? { [pattern.filled ? 'fill' : 'stroke']: ink } : {})}></path>
          </pattern>`,
      );
    }
  } else if (fill) {
    const gradient = normalizeDiagramGradient(fill);
    if (gradient) {
      const stops = gradient.stops.map(
        (stop) =>
          svg`<stop offset=${stop.offset} stop-opacity=${stop.opacity ?? 1} style=${styleMap({ 'stop-color': stop.color })}></stop>`,
      );
      shape.fill = define(`gradient|${JSON.stringify(gradient)}`, (id) =>
        gradient.type === 'radial'
          ? svg`<radialGradient id=${id}>${stops}</radialGradient>`
          : svg`<linearGradient id=${id} gradientTransform=${`rotate(${gradient.angle ?? 0} 0.5 0.5)`}>${stops}</linearGradient>`,
      );
    }
  }
  return patterned;
}

/** Resolves where the stroke sits relative to the outline. */
function strokeAlignment(style: PaintStyle): 'inside' | 'outside' | 'center' {
  return style.strokeAlignment === 'inside' || style.strokeAlignment === 'outside'
    ? style.strokeAlignment
    : 'center';
}

/** Writes the doubled stroke width plus the clip or mask for an inside or outside stroke. */
function applyOffsetStroke(
  stroke: Record<string, string>,
  alignment: 'inside' | 'outside',
  width: string | undefined,
  node: DiagramNode,
  path: string,
  index: number,
  define: PaintDefine,
): void {
    // Draw twice the width and keep the half on the wanted side. The value
    // is a plain number: Firefox rejects a unitless calc() here.
    stroke['stroke-width'] =
      width === undefined
        ? 'calc(2 * var(--war-diagram-node-stroke-width, 2px))'
        : String(Number(width) * 2);
    const reach = Number(width ?? 2) * 2 + 4;
    if (alignment === 'inside')
      stroke['clip-path'] = define(
        `clip|${index}|${path}`,
        (id) => svg`<clipPath id=${id}><path d=${path}></path></clipPath>`,
      );
    else
      stroke.mask = define(
        `mask|${index}|${path}|${reach}`,
        (id) => svg`
          <mask id=${id} maskUnits="userSpaceOnUse" x=${-reach} y=${-reach} width=${node.width + reach * 2} height=${node.height + reach * 2}>
            <rect x=${-reach} y=${-reach} width=${node.width + reach * 2} height=${node.height + reach * 2} fill="white"></rect>
            <path d=${path} fill="black"></path>
          </mask>`,
      );
}

/** Builds the drop shadow filter definition of a node. */
function shadowFilter(shadow: PaintShadow, node: DiagramNode, define: PaintDefine): string {
  return define(`shadow|${JSON.stringify(shadow)}`, (id) => {
      const reach =
        shadow.blur * 2 +
        shadow.spread +
        Math.max(Math.abs(shadow.offsetX), Math.abs(shadow.offsetY)) +
        4;
      return svg`
        <filter id=${id} filterUnits="userSpaceOnUse" x=${-reach} y=${-reach} width=${node.width + reach * 2} height=${node.height + reach * 2} color-interpolation-filters="sRGB">
          ${shadow.spread > 0 ? svg`<feMorphology in="SourceAlpha" operator="dilate" radius=${shadow.spread} result="spread"></feMorphology>` : nothing}
          <feGaussianBlur in=${shadow.spread > 0 ? 'spread' : 'SourceAlpha'} stdDeviation=${shadow.blur / 2}></feGaussianBlur>
          <feOffset dx=${shadow.offsetX} dy=${shadow.offsetY} result="offset"></feOffset>
          <feFlood flood-opacity=${shadow.opacity} style=${styleMap({ 'flood-color': shadow.color })}></feFlood>
          <feComposite in2="offset" operator="in"></feComposite>
          <feMerge><feMergeNode></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge>
        </filter>`;
    });
}

/** Clamps a numeric style value into a string, or undefined when not a number. */
function clampNumber(value: unknown, min: number, max: number): string | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? String(Math.max(min, Math.min(max, value)))
    : undefined;
}

/** Sets a style entry only when the value is defined. */
function setStyle(target: Record<string, string>, name: string, value: string | undefined): void {
  if (value !== undefined) target[name] = value;
}

/** Writes the colour, opacity, dash, cap and join of a stroke. */
function applyStrokeBasics(stroke: Record<string, string>, style: PaintStyle, colour: PaintStyle['stroke']): void {
  setStyle(stroke, 'stroke', sanitizeDiagramPaint(colour));
  setStyle(stroke, 'stroke-opacity', clampNumber(style.strokeOpacity, 0, 1));
  setStyle(
    stroke,
    'stroke-dasharray',
    normalizeDiagramDashArray(style.strokeDasharray),
  );
  if (['butt', 'round', 'square'].includes(style.strokeLinecap as string))
    stroke['stroke-linecap'] = style.strokeLinecap as string;
  if (['miter', 'round', 'bevel'].includes(style.strokeLinejoin as string))
    stroke['stroke-linejoin'] = style.strokeLinejoin as string;
}

/** Executes paintNode for WarDiagram. */
export function renderNode(host: DiagramHost, node: DiagramNode, path: string, index: number, defs: Map<string, { id: string; template: TemplateResult }>,) {
  const { style, sources } = host.resolveStyle(node, statesOf(host, node));
  const highContrast = host.highContrastActive;
  // In high contrast only state colours, such as the selection, are kept:
  // authored colours give way to the surface and text colours.
  const authored = (name: 'stroke' | 'color') =>
    highContrast && !sources[name]?.startsWith('state:')
      ? undefined
      : style[name];
  const define = makeDefiner(defs);
  const shape: Record<string, string> = {};
  const stroke: Record<string, string> = {};
  const patterned = applyFill(host, style, shape, define);
  setStyle(shape, 'fill-opacity', clampNumber(style.fillOpacity, 0, 1));
  applyStrokeBasics(stroke, style, authored('stroke'));
  const alignment = strokeAlignment(style);
  const width = clampNumber(style.strokeWidth, 0, 200);
  if (alignment === 'center') setStyle(stroke, 'stroke-width', width);
  else applyOffsetStroke(stroke, alignment, width, node, path, index, define);
  const shadow = host.renderShadows
    ? normalizeDiagramShadow(style.shadow)
    : undefined;
  const group: Record<string, string> = {};
  setStyle(group, 'opacity', clampNumber(style.opacity, 0, 1));
  if (shadow) group.filter = shadowFilter(shadow, node, define);
  return {
    shape,
    stroke,
    group,
    alignment,
    patterned,
    label: sanitizeDiagramPaint(authored('color')),
  };
}

/** Executes renderNodeMedia for WarDiagram. */
export function renderNodeMedia(host: DiagramHost, node: DiagramNode) {
  const icon = node.data?.icon;
  const image = node.data?.image as { src?: string; fit?: 'contain'; alt?: string } | undefined;
  const parts = [];
  if (typeof icon === 'string') {
    const l = diagramIconLayout(node, { name: icon, size: Number(node.data?.iconSize) || undefined });
    if (l.svg) parts.push(svg`<svg class="node-icon" part="node-icon" aria-hidden="true" x=${l.rect.x} y=${l.rect.y} width=${l.rect.width} height=${l.rect.height}>${unsafeSVG(l.svg)}</svg>`);
  }
  if (image?.src && /^(https?:|\/|data:image\/)/i.test(image.src)) {
    const r = diagramImageFitRect(node, { width: node.width, height: node.height }, image.fit ?? 'contain');
    parts.push(svg`<image class="node-image" part="node-image" href=${image.src} x=${r.x} y=${r.y} width=${r.width} height=${r.height} role="img" aria-label=${image.alt ?? ''}></image>`);
  }
  return parts.length ? parts : nothing;
}
