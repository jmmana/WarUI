import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F07',
  'Virtual and pointer anchors',
  'Click anywhere in the dashed box: the panel follows the clicked point.',
  {
    attributes: [['trigger', 'manual']],
    setup: ({ pop, anchor, stage, el }) => {
      const chart = el('div', 'Click a point', {
        style:
          'inline-size:100%;block-size:9rem;border:1px dashed;cursor:crosshair',
      });
      chart.addEventListener('click', (event) => {
        pop.anchorPoint = { x: event.clientX, y: event.clientY };
        pop.content = `x ${Math.round(event.offsetX)}, y ${Math.round(event.offsetY)}`;
        void pop.show();
      });
      anchor.hidden = true;
      stage.append(chart);
    },
    code: "const chart = el('div', 'Click a point', { style: 'inline-size:100%;block-size:9rem;border:1px dashed;cursor:crosshair' });\nchart.addEventListener('click', (event) => {\n  pop.anchorPoint = { x: event.clientX, y: event.clientY };\n  pop.content = `x ${Math.round(event.offsetX)}, y ${Math.round(event.offsetY)}`;\n  void pop.show();\n});\nanchor.hidden = true;\nstage.append(chart);",
  },
);
