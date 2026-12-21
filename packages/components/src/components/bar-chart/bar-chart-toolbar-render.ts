import { html, nothing, type TemplateResult } from 'lit';

import { physicalSide } from './bar-chart-i18n.js';

import { TOOL_GLYPHS } from './bar-chart-toolbar-words.js';
import type { WarBarChartToolItem } from './bar-chart-toolbar-types.js';
import type { WarBarChartToolbar } from './bar-chart-toolbar-types.js';
import type { ToolbarController } from './bar-chart-toolbar.js';

/** Computes the tools that stay in the bar and those moved to the overflow menu. */
function computeToolOverflow(
  items: (WarBarChartToolItem | 'separator')[],
  options: WarBarChartToolbar,
  width: number,
): {
  items: (WarBarChartToolItem | 'separator')[];
  more: WarBarChartToolItem[];
} {
  if (!options.overflow) return { items, more: [] };
  const keep =
    typeof options.overflow === 'object'
      ? (options.overflow.alwaysShow ?? [])
      : [];
  const tools = items.filter(
    (item): item is WarBarChartToolItem => item !== 'separator',
  );
  const room = Math.floor(width / (options.showLabels ? 130 : 36));
  if (tools.length <= room) return { items, more: [] };
  const drop = tools
    .map((item, i) => ({ item, rank: item.priority ?? -i }))
    .filter(({ item }) => !keep.includes(item.id))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, tools.length - Math.max(0, room - 1))
    .map(({ item }) => item);
  return {
    items: items.filter((item) => item === 'separator' || !drop.includes(item)),
    more: tools.filter((item) => drop.includes(item)),
  };
}

/** Renders the overflow button that opens the hidden tools as a menu. */
function renderMoreButton(
  c: ToolbarController,
  more: WarBarChartToolItem[],
  index: number,
) {
  return html`<button
    type="button"
    part="tool"
    class="tool"
    data-tool="more"
    aria-haspopup="menu"
    aria-label=${c.word('more')}
    tabindex=${index === c.focus ? 0 : -1}
    @click=${(event: Event) => {
      const node = event.currentTarget as HTMLElement;
      c.open(
        {
          x: node.offsetLeft,
          y: node.offsetTop + node.offsetHeight,
          title: c.word('more'),
          target: { type: 'background' },
          items: more.map((item) => ({
            id: item.id,
            label: c.label(item),
            disabled: c.disabled(item),
            action: () => void c.run(item.id, 'toolbar'),
          })),
          from: 'tool',
        },
        node,
      );
    }}
  >
    <span aria-hidden="true">${TOOL_GLYPHS.more}</span>
  </button>`;
}

/** The toolbar for a chart of this width. */
export function renderToolbar(c: ToolbarController, width: number) {
  const options = c.options;
  if (!c.host.toolbar || options.visible === false) return nothing;
  const items = c.items();
  if (!items.some((item) => item !== 'separator')) return nothing;
  const { items: shown, more } = computeToolOverflow(items, options, width);
  const side =
    physicalSide(options.position, c.host.inlineReversed === true) ?? 'top';
  let index = 0;
  return html`<div
    part="toolbar"
    role="toolbar"
    aria-label=${c.word('toolbar')}
    aria-orientation=${side === 'left' || side === 'right' ? 'vertical' : 'horizontal'}
    class="war-toolbar ${side} ${options.align ?? 'end'} ${
      options.variant ?? 'outlined'
    } ${options.overlay ? 'overlay' : ''}"
    style="--war-tip-delay:${options.tooltip?.delay ?? 400}ms"
    @keydown=${(event: KeyboardEvent) => c.rove(event)}
  >
    <slot name="toolbar-start"></slot>
    ${shown.map((item) => {
      if (item === 'separator')
        return html`<span class="separator" role="separator"></span>`;
      if (item.type === 'custom')
        return html`<span class="custom">${item.render?.()}</span>`;
      return c.button(item, index++);
    })}
    ${more.length ? renderMoreButton(c, more, index) : nothing}
    <slot name="toolbar-end"></slot>
  </div>`;
}

/** Renders one tool button. */
export function renderToolButton(
  c: ToolbarController,
  item: WarBarChartToolItem,
  index: number,
): TemplateResult {
  const options = c.options;
  const label = c.label(item);
  const tip = options.tooltip?.enabled !== false;
  return html`<button
    type="button"
    part="tool"
    class="tool"
    data-tool=${item.id}
    tabindex=${index === c.focus ? 0 : -1}
    aria-label=${label}
    aria-pressed=${c.pressed(item.id) ?? nothing}
    data-tip=${tip ? label : nothing}
    ?disabled=${c.disabled(item)}
    @focus=${() => (c.focus = index)}
    @click=${(event: Event) => c.click(item, event)}
  >
    <span aria-hidden="true"
      >${
        options.iconRenderer?.(item.id) ??
        options.icons?.[item.id] ??
        TOOL_GLYPHS[item.id] ??
        '•'
      }</span
    >
    ${options.showLabels ? html`<span>${label}</span>` : nothing}
    ${
      item.badge === undefined
        ? nothing
        : html`<span class="badge">${item.badge}</span>`
    }
  </button>`;
}

/** Moves focus between tools with the arrow keys. */
export function handleToolbarKey(
  c: ToolbarController,
  event: KeyboardEvent,
): void {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
    event.key
  ];
  if (!step && event.key !== 'Home' && event.key !== 'End') return;
  const bar = event.currentTarget as HTMLElement;
  const all = [
    ...bar.querySelectorAll<HTMLElement>(
      'button:not([disabled]), select, input',
    ),
  ];
  const at = all.indexOf(event.target as HTMLElement);
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? all.length - 1
        : (at + step! + all.length) % all.length;
  event.preventDefault();
  event.stopPropagation();
  all[next]?.focus();
}

/** Runs or opens the menu of a clicked tool. */
export function handleToolClick(
  c: ToolbarController,
  item: WarBarChartToolItem,
  event: Event,
): void {
  if (item.run) return item.run();
  if (item.id === 'export' && c.formats.length > 1) {
    const node = event.currentTarget as HTMLElement;
    c.open(
      {
        x: node.offsetLeft,
        y: node.offsetTop + node.offsetHeight,
        title: c.word('export'),
        target: { type: 'background' },
        items: c.formats.map((format) => ({
          id: format,
          label: format.toUpperCase(),
          action: () => void c.run('export', 'toolbar', format),
        })),
        from: 'tool',
      },
      node,
    );
  } else void c.run(item.id, 'toolbar');
}
