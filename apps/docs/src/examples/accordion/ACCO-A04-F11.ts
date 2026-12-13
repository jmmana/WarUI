import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F11',
  title: 'Automatic content height measurement',
  expected:
    'The panel animates to the real height of its content, with no height value to set.',
  controls: [],
  attributes: () => [['duration', '500']],
  markup: () =>
    `<war-accordion-item value="short" header="Short"><p slot="panel">One line.</p></war-accordion-item><war-accordion-item value="tall" header="Tall"><div slot="panel">${'<p>A paragraph of content.</p>'.repeat(8)}</div></war-accordion-item>`,
});
