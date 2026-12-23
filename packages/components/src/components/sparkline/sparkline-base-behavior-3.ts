import { renderActive, labelFor, renderTrend, render } from './sparkline-render.js';
import { getSparklineHost } from './sparkline-host.js';
import { SparklineBaseBehavior2 } from './sparkline-base-behavior-2.js';

/** Behavior group 3 of the sparkline. */
export class SparklineBaseBehavior3 extends SparklineBaseBehavior2 {
  protected renderActive() { return renderActive(getSparklineHost(this)); }

  protected labelFor(edge: 'start' | 'end') { return labelFor(getSparklineHost(this), edge); }

  protected renderTrend() { return renderTrend(getSparklineHost(this)); }

  protected override render() { return render(getSparklineHost(this)); }
}
