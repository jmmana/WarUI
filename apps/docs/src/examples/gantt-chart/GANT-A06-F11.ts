import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** The keys of the links, laid over the chart without taking presses. */
function addHints(
  target: HTMLElement,
  values: Readonly<Record<string, string | boolean | number>>,
) {
  const hints = target.ownerDocument.createElement('p');
  hints.textContent = `${String(values['link'] || 'l')}: start a link. S, F: choose the ends. Enter: create. Escape: leave. ${String(values['next'] || 'Alt+ArrowDown')}: next link of the task.`;
  hints.style.cssText =
    'position:absolute;inset-block-start:0;inset-inline-end:0;max-inline-size:18rem;margin:0;padding:8px;pointer-events:none;border:1px solid var(--war-color-border);background:var(--war-color-surface);color:var(--war-color-on-surface)';
  target.style.position = 'relative';
  target.append(hints);
}

const example: Example = {
  featureId: 'GANT-A06-F11',
  title: 'Keyboard linking',
  description:
    'Focus a bar and press L, move to the successor and press Enter. S and F choose the ends, 1 to 4 the type, Escape leaves. Alt with up or down walks the links of the task; Delete removes the one reached. `linkKeyBindings` changes the keys and `focusLink(id)` goes to a link from code.',
  expectedBehavior:
    'Every step is announced. Type other keys to change the two bindings; "Show key hints" lays the list of keys over the chart.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'hints',
      label: 'Show key hints',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'link',
      label: 'Key that starts a link',
      type: 'text',
      default: 'l',
    },
    {
      name: 'next',
      label: 'Key for the next link',
      type: 'text',
      default: 'Alt+ArrowDown',
    },
    {
      name: 'keys',
      label: 'Keyboard linking',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources('', ['linkKeyBindings']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: GANTT_LINKS,
      keyboardLinking: values['keys'] !== false,
      linkKeyBindings: {
        link: String(values['link'] || 'l'),
        next: String(values['next'] || 'Alt+ArrowDown'),
      },
    });
    if (values['hints'] === true) addHints(target, values);
    addButton(chart, 'Go to the link from Design to Screens', () =>
      chart.focusLink('design-ui'),
    );
  },
};

export default example;
