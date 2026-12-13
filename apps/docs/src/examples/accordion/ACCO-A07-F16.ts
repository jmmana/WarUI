import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A07-F16',
  title: 'Horizontal accordion in RTL',
  expected:
    'The first panel starts at inline-start and expands toward inline-end. RTL uses Left for next and vertical-rl header strips; LTR uses Right and vertical-lr.',
  controls: [
    choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
    choice('expanded', 'Expanded panel', '0', ['0', '1', '2', '3']),
    {
      name: 'duration',
      label: 'Animation duration',
      type: 'number',
      default: 250,
      min: 0,
      max: 1000,
    },
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.duration = Number(values.duration);
    accordion.orientation = 'horizontal';
    accordion.dir = String(values.dir);
    accordion.defaultExpanded = [`panel-${String(values.expanded)}`];
    accordion.items = ['Mountains', 'Forest', 'Desert', 'Coast'].map(
      (header, index) => ({
        id: `panel-${index}`,
        header,
        content: `${header} product collection`,
      }),
    );
    const style = document.createElement('style');
    accordion.classList.add('horizontal-demo');
    style.textContent = `.horizontal-demo{--war-accordion-duration:${Math.max(0, Number(values.duration))}ms;max-inline-size:100%}`;
    accordion.append(style);
    log('Switch direction during expansion to verify logical sizing.');
    button('Mirror live', () => {
      accordion.dir = accordion.dir === 'rtl' ? 'ltr' : 'rtl';
    });
  },
});
