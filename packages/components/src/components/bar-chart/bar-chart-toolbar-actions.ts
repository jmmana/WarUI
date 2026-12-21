import { DEFAULT_TOOLS, DICTIONARIES, ENGLISH_WORDS } from './bar-chart-toolbar-words.js';
import type { Source, Words } from './bar-chart-toolbar-words.js';
import type { WarBarChartExportFormat, WarBarChartToolbar, WarBarChartToolItem } from './bar-chart-toolbar-types.js';
import type { ToolbarController } from './bar-chart-toolbar.js';


/** Runs a tool through the cancellable `before-toolbar-action` event. */
export async function runToolbarItem(c: ToolbarController, id: string, source: Source = 'api', format?: WarBarChartExportFormat): Promise<boolean> {
  const state = c.host.toolState[id];
  if (state?.disabled) return false;
  const waits: Promise<boolean>[] = [];
  const detail = {
    id,
    source,
    options: { ...c.options.export, format },
    /** Gate the action on a promise, such as a confirm dialog. */
    waitUntil: (allowed: Promise<boolean>) => waits.push(allowed),
  };
  if (
    !c.host.emit('before-toolbar-action', detail, { cancelable: true }) ||
    (await Promise.all(waits)).includes(false)
  )
    return false;
  const host = c.host;
  const step = c.options.zoom?.step ?? 0.8;
  if (id === 'zoomIn') host.zoomBy(step);
  else if (id === 'zoomOut') host.zoomBy(1 / step);
  else if (id === 'zoomSelect' || id === 'pan')
    host.setInteractionMode(host.interactionMode === id ? undefined : id);
  else if (id === 'reset') host.resetView(c.options.reset?.scope);
  else if (id === 'orientation')
    host.setOrientation(
      host.plotDirection === 'vertical' ? 'horizontal' : 'vertical',
    );
  else if (id === 'dataTable') host.toggleDataTable();
  else if (id === 'fullscreen') await host.toggleFullscreen();
  else if (id === 'export')
    await c.exportAs(
      detail.options.format ?? c.formats[0]!,
      detail.options,
    );
  host.emit('toolbar-action', { id, source });
  return true;
}

/** Exports the chart in one format. */
export async function exportFromToolbar(c: ToolbarController, format: WarBarChartExportFormat, options: NonNullable<WarBarChartToolbar['export']>): Promise<void> {
  const own = c.host.exportOptions;
  const { fileName, scale, background, dataScope, csvDelimiter } = options;
  c.host.exportOptions = Object.fromEntries(
    Object.entries({
      ...own,
      fileName: fileName ?? own?.fileName,
      scale: scale ?? own?.scale,
      background: background ?? own?.background,
      scope: dataScope ?? own?.scope,
      delimiter: csvDelimiter ?? own?.delimiter,
      valueFormatter: options.valueFormatter ?? own?.valueFormatter,
    }).filter(([, value]) => value !== undefined),
  );
  try {
    await c.host.exportChart(format);
  } finally {
    c.host.exportOptions = own;
  }
}

/** Disabled and pressed state of every tool, for external toolbars. */
export function computeToolStates(c: ToolbarController): Record<string, { disabled: boolean; pressed?: boolean }> {
  return Object.fromEntries(
    [...DEFAULT_TOOLS, 'zoomSelect', 'pan', 'fullscreen']
      .filter((id) => id !== 'separator')
      .map((id) => {
        const item = {
          id,
          ...c.host.toolState[id],
        };
        return [
          id,
          { disabled: c.disabled(item), pressed: c.pressed(id) },
        ];
      }),
  );
}

/** Tells whether a tool is disabled. */
export function isToolDisabled(c: ToolbarController, item: WarBarChartToolItem): boolean {
  if (item.disabled) return true;
  const { view, total, min } = c.host.zoomInfo;
  const span = view.end - view.start;
  if (item.id === 'zoomIn') return span <= min;
  if (item.id === 'zoomOut' || item.id === 'pan') return span >= total;
  if (item.id === 'reset')
    return !c.host.viewChanged(c.options.reset?.scope);
  return false;
}

/** Tells whether a toggle tool is pressed. */
export function isToolPressed(c: ToolbarController, id: string): boolean | undefined {
  if (id === 'zoomSelect' || id === 'pan')
    return c.host.interactionMode === id;
  if (id === 'dataTable') return c.host.showDataTable;
  if (id === 'fullscreen') return c.fullscreen;
  return undefined;
}

/** Gets the visible label of a tool. */
export function getToolLabel(c: ToolbarController, item: WarBarChartToolItem): string {
  if (item.label) return item.label;
  const { id } = item;
  if (id === 'orientation')
    return c.word(
      c.host.plotDirection === 'vertical'
        ? 'orientationH'
        : 'orientationV',
    );
  if (id === 'dataTable' && c.host.showDataTable)
    return c.word('hideTable');
  if (id === 'fullscreen' && c.fullscreen)
    return c.word('exitFullscreen');
  return c.options.labels?.[id] ?? c.word(id as keyof Words) ?? id;
}

/** Items in order, with programmatic state applied. */
export function getToolItems(c: ToolbarController): (WarBarChartToolItem | 'separator')[] {
  return (c.options.items ?? DEFAULT_TOOLS)
    .map((item) =>
      item === 'separator'
        ? item
        : {
            ...(typeof item === 'string' ? { id: item } : item),
            ...c.host.toolState[typeof item === 'string' ? item : item.id],
          },
    )
    .filter((item) => item === 'separator' || !item.hidden);
}

/** Gets one translated toolbar word. */
export function getToolbarWord(c: ToolbarController, key: keyof Words): string {
  const language = (c.host.locale ?? 'en').split('-')[0]!;
  const scoped = c.host.messages?.[`export.${key}`];
  return (
    c.options.labels?.[key] ??
    (typeof scoped === 'string' ? scoped : undefined) ??
    (DICTIONARIES[language] ?? ENGLISH_WORDS)[key] ??
    ENGLISH_WORDS[key]
  );
}
