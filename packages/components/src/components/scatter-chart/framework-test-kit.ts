/** Test helpers that work with the chart under any framework wrapper. */
import type { WarScatterChart } from './war-scatter-chart.js';

const marks = (chart: WarScatterChart) => [
  ...chart.shadowRoot!.querySelectorAll<SVGGElement>('.mark'),
];

export const warScatterTestKit = {
  /** Waits until the chart has rendered its points. */
  async waitForRender(chart: WarScatterChart): Promise<void> {
    await chart.updateComplete;
  },
  /** The keys of the points drawn now. */
  pointKeys(chart: WarScatterChart): string[] {
    return marks(chart).map((mark) => mark.dataset['key']!);
  },
  /** Clicks a point as a pointer would and resolves with the event detail. */
  async clickPoint(
    chart: WarScatterChart,
    key: string,
  ): Promise<{ key?: string } | undefined> {
    const mark = marks(chart).find((node) => node.dataset['key'] === key);
    if (!mark) throw new Error(`No point with key "${key}"`);
    const seen = new Promise<{ key?: string }>((resolve) =>
      chart.addEventListener(
        'war-item-click',
        (event) => resolve((event as CustomEvent<{ key?: string }>).detail),
        { once: true },
      ),
    );
    mark.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true }),
    );
    return seen;
  },
};
