import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { contrastRatio } from '../chip/chip-color.js';
import { channels, parseColor, serializeColor } from '../color-picker/color.js';
import { getCardLabels } from './board-fields.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanText } from './kanban-text.js';
import type { KanbanCard, KanbanLabel } from './kanban-types.js';

type Rgb = readonly [number, number, number];

const painted = new Map<string, Rgb | undefined>();

/** Returns the tags of a card with the text and colour of the shared dictionary. */
export function resolveTags(host: KanbanHost, card: KanbanCard): KanbanLabel[] {
  const tags = new Map<string, KanbanLabel>();
  for (const raw of getCardLabels(card, host.tagsField)) {
    const found = host.labelDefinitions?.find(
      (entry) => entry.id === raw.text || entry.text === raw.text,
    );
    const text = found ? found.text || found.id : raw.text;
    const color = found ? found.color : raw.color;
    tags.set(text, isColor(color) ? { text, color } : { text });
  }
  return [...tags.values()];
}

/** Tells whether a value is a CSS colour the browser accepts. */
function isColor(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false;
  return typeof CSS !== 'undefined' && CSS.supports
    ? CSS.supports('color', value)
    : Boolean(parseColor(value));
}

/** Draws one pixel of a colour the parser does not read, such as `teal`; opaque ones only. */
function getPaintedRgb(color: string): Rgb | undefined {
  if (painted.has(color)) return painted.get(color);
  const context = document.createElement('canvas').getContext?.('2d');
  let rgb: Rgb | undefined;
  if (context && !color.includes('var(')) {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    if (a === 255) rgb = [r!, g!, b!];
  }
  painted.set(color, rgb);
  return rgb;
}

/**
 * Returns an opaque fill and the ink token, black or white, that reads best on it.
 * The fill is the colour of the card, without its alpha when it has one.
 */
export function getTagFill(
  color: string,
): { background: string; color: string } | undefined {
  const parsed = parseColor(color);
  const rgb = parsed
    ? (channels(parsed) as unknown as Rgb)
    : getPaintedRgb(color);
  if (!rgb) return undefined;
  const isDark =
    contrastRatio(rgb, [255, 255, 255]) > contrastRatio(rgb, [0, 0, 0]);
  return {
    background:
      parsed && (parsed.a ?? 1) < 1
        ? serializeColor({ ...parsed, a: 1 })
        : color,
    color: isDark ? 'var(--war-ink-light)' : 'var(--war-ink-dark)',
  };
}

/** Renders one tag chip in the variant of the board. */
function renderTag(host: KanbanHost, tag: KanbanLabel): TemplateResult {
  const variant = host.tagVariant ?? 'dot';
  const fill =
    variant === 'filled' && tag.color ? getTagFill(tag.color) : undefined;
  const styles =
    variant === 'outline' && tag.color
      ? { borderColor: tag.color }
      : (fill ?? {});
  const hasDot = Boolean(tag.color) && !fill && variant !== 'outline';
  return html`<span
    class="war-kanban-label"
    role="listitem"
    data-variant=${variant}
    title=${tag.text}
    style=${styleMap(styles)}
    >${hasDot ? html`<i style=${styleMap({ background: tag.color })}></i>` : nothing}<span
      class="war-kanban-tag-text"
      >${host.tagTemplate ? host.tagTemplate(tag) : tag.text}</span
    ></span
  >`;
}

/** Renders the tags of a card as a list. */
export function renderTags(
  host: KanbanHost,
  text: KanbanText,
  card: KanbanCard,
): TemplateResult | typeof nothing {
  const tags = resolveTags(host, card);
  if (!tags.length) return nothing;
  return html`<span
    class="war-kanban-labels"
    role="list"
    aria-label=${text('kanbanTags')}
    >${tags.map((tag) => renderTag(host, tag))}</span
  >`;
}
