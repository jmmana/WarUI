import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A10-F20',
  title: 'Nested accordions: event isolation and bubbling',
  expected:
    'Toggling an inner item logs only in the inner instance log and, with depth 1, in the bubbling DOM log. Collapsing the outer item cascades collapse events from the inner instance with source parentCollapse.',
  controls: [
    check('cascade', 'collapseDescendants', true),
    check('stop', 'stopPropagation in inner DOM handler'),
  ],
  markup: () =>
    '<war-accordion-item value="outer" header="Outer" default-open><div slot="panel"><war-accordion-list id="inner"><war-accordion-item value="inner-1" header="Inner 1"><p slot="panel">Inner content</p></war-accordion-item></war-accordion-list></div></war-accordion-item>',
  setup(accordion, values, log) {
    accordion.collapseDescendants = Boolean(values.cascade);
    const inner = accordion.querySelector<typeof accordion>('#inner');
    if (!inner) return;
    const lines: string[] = [];
    const write = (line: string) => {
      lines.push(line);
      log(lines.slice(-8).join('\n'));
    };
    accordion.on('item-expand', (event) =>
      write(`outer instance: ${event.detail.value}`),
    );
    inner.on('item-expand', (event) =>
      write(`inner instance: ${event.detail.value}`),
    );
    inner.on('item-collapse', (event) =>
      write(`inner collapse (${event.detail.source})`),
    );
    if (values.stop)
      inner.addEventListener('war-item-expand', (event) =>
        event.stopPropagation(),
      );
    accordion.addEventListener('war-item-expand', (event) => {
      const detail = (event as CustomEvent<{ depth: number; value: string }>)
        .detail;
      write(`DOM: ${detail.value} depth ${detail.depth}`);
    });
  },
});
