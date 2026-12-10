import type { WarOrgChart } from './war-org-chart.js';

type Interaction =
  | { type: 'select'; key: string }
  | { type: 'toggle'; key: string }
  | { type: 'search'; query: string }
  | { type: 'zoom'; direction: 'in' | 'out' | 'fit' };

/** Helpers that set data, trigger interactions and read state without relying on internal markup. */
export function warOrgChartTestUtils(chart: WarOrgChart): {
  setData(data: unknown[]): Promise<void>;
  interact(action: Interaction): Promise<void>;
  nodes(): string[];
  state(): { nodes: number; collapsed: string[]; zoom: number };
} {
  const marks = (): string[] =>
    [...(chart.shadowRoot?.querySelectorAll<SVGGElement>('.mark') ?? [])].map(
      (mark) => mark.dataset['key'] ?? '',
    );
  return {
    async setData(data) {
      chart.data = data;
      await chart.updateComplete;
    },
    async interact(action) {
      if (action.type === 'select') {
        const mark = chart.shadowRoot?.querySelector<SVGGElement>(
          `.mark[data-key="${CSS.escape(action.key)}"]`,
        );
        if (!mark) throw new Error(`No node "${action.key}".`);
        mark.dispatchEvent(
          new MouseEvent('click', { bubbles: true, composed: true }),
        );
      } else if (action.type === 'toggle') chart.toggle(action.key);
      else if (action.type === 'search') chart.search(action.query);
      else if (action.direction === 'in') chart.zoomIn();
      else if (action.direction === 'out') chart.zoomOut();
      else chart.fit();
      await chart.updateComplete;
    },
    nodes: marks,
    state: () => ({
      nodes: marks().length,
      collapsed: [...chart.collapsed],
      zoom: chart.zoom,
    }),
  };
}
