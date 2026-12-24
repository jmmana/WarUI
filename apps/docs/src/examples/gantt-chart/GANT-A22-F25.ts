import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** The text spacing of WCAG 1.4.12, inherited by the chart. */
const SPACING = 'line-height:1.5;letter-spacing:0.12em;word-spacing:0.16em;';

const choices = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }));

const example: Example = {
  featureId: 'GANT-A22-F25',
  title: 'Zoom, reflow and text spacing',
  description:
    'With `layout`, a narrow chart stacks the task list above the timeline, the toolbar wraps and rows grow with the text. `a11y.textSpacingSafe` gives the growing text without the narrow layouts. To test zoom, set the browser to 400% on a 1280px wide screen, or text only to 200%.',
  expectedBehavior:
    'Below 600px the layout changes and is announced, and the focused task keeps focus. A cut name shows in full when its cell has focus; Escape closes it.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'width',
      label: 'Container width (320 to 1600)',
      type: 'number',
      default: 480,
      min: 320,
      max: 1600,
    },
    {
      name: 'narrowMode',
      label: 'Narrow mode',
      type: 'select',
      default: 'auto',
      options: choices(['auto', 'stacked', 'timeline-only']),
    },
    {
      name: 'textScale',
      label: 'Text scale',
      type: 'select',
      default: '100',
      options: choices(['100', '150', '200']),
    },
    {
      name: 'spacing',
      label: 'Text spacing styles (1.4.12)',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['layout', 'a11y']),
  async render(target, values) {
    const box = target.ownerDocument.createElement('div');
    box.style.cssText = `max-inline-size:100%;inline-size:${Number(values['width'])}px`;
    target.replaceChildren(box);
    const scale = Number(values['textScale']) / 100;
    let status: HTMLElement | undefined;
    let shown = 'split';
    const chart = await renderGanttChart(box, {
      layout: {
        responsiveBreakpoint: 600,
        narrowMode: values['narrowMode'] as 'auto',
      },
      a11y: { textSpacingSafe: true },
      onLayoutModeChange: ({ mode }) => {
        shown = mode;
        if (status) status.textContent = `Layout: ${mode}`;
      },
    });
    chart.style.setProperty('--war-gantt-font-size', `${0.8125 * scale}rem`);
    if (values['spacing'] === true) chart.style.cssText += SPACING;
    status = addStatus(chart, `Layout: ${shown}`);
  },
};

export default example;
