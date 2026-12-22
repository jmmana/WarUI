/** Small multiples: one `war-bar-chart` per value of a field. */
export interface WarBarChartFacetOptions {
  data: Record<string, unknown>[];
  field: string;
  /** Second field: a grid with `rowField` rows and `field` columns. */
  rowField?: string;
  columns?: number;
  minPanelWidth?: number;
  panelHeight?: number;
  gap?: number;
  /** `shared` uses one value range in every panel. Default `shared`. */
  scale?: 'shared' | 'independent';
  /** Field of the values, to compute the shared range. */
  valueKey: string;
  sort?: 'data' | 'name' | 'total' | ((a: FacetPanel, b: FacetPanel) => number);
  header?: (panel: FacetPanel) => string;
  /** Properties given to every chart. */
  chart?: Record<string, unknown>;
  onPanelClick?: (panel: FacetPanel) => void;
}

export interface FacetPanel {
  name: string;
  row?: string;
  column: string;
  total: number;
  rows: Record<string, unknown>[];
}

export function facetPanels(options: WarBarChartFacetOptions): FacetPanel[] {
  const { data, field, rowField, valueKey, sort = 'data' } = options;
  const unique = (key: string) => [
    ...new Set(data.map((row) => `${row[key] as string}`)),
  ];
  const columns = unique(field);
  const rows = rowField ? unique(rowField) : [undefined];
  const panels = rows.flatMap((row) =>
    columns.map((column): FacetPanel => {
      const own = data.filter(
        (d) =>
          `${d[field] as string}` === column &&
          (row === undefined || `${d[rowField!] as string}` === row),
      );
      return {
        name: row === undefined ? column : `${row} · ${column}`,
        row,
        column,
        total: own.reduce((sum, d) => sum + (Number(d[valueKey]) || 0), 0),
        rows: own,
      };
    }),
  );
  if (rowField || sort === 'data') return panels;
  return panels.sort(
    typeof sort === 'function'
      ? sort
      : sort === 'name'
        ? (a, b) => a.name.localeCompare(b.name)
        : (a, b) => b.total - a.total,
  );
}

type FacetChart = HTMLElement & Record<string, unknown>;
type Panels = ReturnType<typeof facetPanels>;

/** Sets the CSS grid of the panels and its accessible name. */
function applyFacetLayout(
  grid: HTMLElement,
  options: WarBarChartFacetOptions,
  panels: Panels,
): void {
  const { columns, minPanelWidth = 220, gap = 12, rowField, field } = options;
  const across = rowField ? new Set(panels.map((p) => p.column)).size : columns;
  grid.style.cssText = `display:grid;gap:${gap}px;grid-template-columns:${
    across
      ? `repeat(${across},minmax(0,1fr))`
      : `repeat(auto-fill,minmax(${minPanelWidth}px,1fr))`
  }`;
  grid.setAttribute('aria-label', `Charts by ${field}`);
}

/** Computes the shared value range of all panels. */
function computeFacetRange(options: WarBarChartFacetOptions, panels: Panels) {
  let values = options.data.map((d) => Number(d[options.valueKey]) || 0);
  if (options.chart?.aggregate === 'sum') {
    const key = (options.chart.categoryKey as string) ?? 'category';
    values = panels.flatMap((panel) => {
      const sums = new Map<unknown, number>();
      for (const d of panel.rows)
        sums.set(
          d[key],
          (sums.get(d[key]) ?? 0) + (Number(d[options.valueKey]) || 0),
        );
      return [...sums.values()];
    });
  }
  return { min: Math.min(0, ...values), max: Math.max(0, ...values) };
}

/** Creates the figure of one panel with its caption and chart. */
function createFacetPanel(
  page: Document,
  options: WarBarChartFacetOptions,
  panel: Panels[number],
  range: { min: number; max: number },
): { figure: HTMLElement; chart: FacetChart } {
  const figure = page.createElement('figure');
  figure.style.margin = '0';
  const caption = page.createElement('figcaption');
  const title = options.header?.(panel) ?? panel.name;
  caption.textContent =
    options.scale === 'independent' ? `${title} (own scale)` : title;
  const chart = page.createElement('war-bar-chart') as unknown as FacetChart;
  Object.assign(chart, {
    height: options.panelHeight ?? 180,
    valueKey: options.valueKey,
    label: panel.name,
    ...options.chart,
    data: panel.rows,
  });
  if (options.scale !== 'independent')
    chart.valueAxis = { ...(options.chart?.valueAxis as object), ...range };
  figure.append(caption, chart);
  figure.addEventListener('click', () => options.onPanelClick?.(panel));
  return { figure, chart };
}

/** Serialises all panels with their titles into one SVG document. */
function formatFacets(grid: HTMLElement, page: Document): string {
  const box = grid.getBoundingClientRect();
  const parts = [...grid.children].map((figure) => {
    const at = figure.getBoundingClientRect();
    const chart = figure.querySelector('war-bar-chart') as HTMLElement & {
      toSVG(): string;
    };
    const caption = figure.querySelector('figcaption')!;
    const title = new XMLSerializer().serializeToString(
      Object.assign(
        page.createElementNS('http://www.w3.org/2000/svg', 'text'),
        { textContent: caption.textContent },
      ),
    );
    const inner = chart
      .toSVG()
      .replace(/^<\?xml[^>]*>/, '')
      .replace(/^<svg/, '<svg y="20"');
    return `<g transform="translate(${at.left - box.left} ${at.top - box.top})">${title.replace('<text', '<text y="14" font-family="sans-serif" font-size="12"')}${inner}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box.width}" height="${box.height}">${parts.join('')}</svg>`;
}

/** Creates the facet grid. */
export function createFacetGrid(
  container: HTMLElement,
  initial: WarBarChartFacetOptions,
) {
  const page = container.ownerDocument;
  const grid = page.createElement('div');
  grid.setAttribute('role', 'group');
  container.append(grid);
  let options = initial;
  let charts: FacetChart[] = [];

  const draw = () => {
    const panels = facetPanels(options);
    applyFacetLayout(grid, options, panels);
    const range = computeFacetRange(options, panels);
    const made = panels.map((panel) =>
      createFacetPanel(page, options, panel, range),
    );
    charts = made.map((item) => item.chart);
    grid.replaceChildren(...made.map((item) => item.figure));
  };
  draw();

  return {
    element: grid,
    get charts() {
      return charts;
    },
    update(patch: Partial<WarBarChartFacetOptions>) {
      options = { ...options, ...patch };
      draw();
    },
    /** All panels with their titles in one SVG document. */
    toSVG: (): string => formatFacets(grid, page),
    destroy: () => grid.remove(),
  };
}
