import {
  AccordionPlayground,
  playgroundEvents,
  playgroundMethods,
  type PlaygroundMethod,
} from '../../lib/accordion-playground.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F21',
  title: 'Live event and API playground',
  expected:
    'Invoking a method shows its resolved value, its events on the timeline and the updated state. Export snippet produces a configuration and call sequence that reproduces the session. Everything runs offline.',
  controls: [],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () => '',
  setup(accordion, _values, log) {
    accordion.items = Array.from({ length: 6 }, (_, i) => ({
      value: `item-${i + 1}`,
      header: `Item ${i + 1}`,
      content: `Panel ${i + 1}`,
    }));
    const playground = new AccordionPlayground(accordion);
    const doc = accordion.ownerDocument;
    const panel = doc.createElement('section');
    panel.setAttribute('aria-label', 'Playground console');
    const field = (label: string, control: HTMLElement) => {
      const wrapper = doc.createElement('label');
      wrapper.append(`${label} `, control);
      return wrapper;
    };
    const method = doc.createElement('select');
    for (const name of playgroundMethods) method.add(option(name));
    const args = doc.createElement('input');
    const timeline = doc.createElement('ol');
    timeline.setAttribute('aria-label', 'Event timeline');
    const state = doc.createElement('pre');
    const paint = () => {
      timeline.replaceChildren(
        ...playground
          .visible()
          .slice(-50)
          .map((entry) => {
            const row = doc.createElement('li');
            row.textContent = `${entry.event} ${entry.detail}`;
            return row;
          }),
      );
      state.textContent = playground.state();
    };
    const button = (label: string, run: () => void | Promise<void>) => {
      const element = doc.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.addEventListener(
        'click',
        () => void Promise.resolve(run()).then(paint),
      );
      return element;
    };
    const filters = playgroundEvents.map((name) => {
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.checked = true;
      box.addEventListener('change', () => {
        if (box.checked) playground.filters.add(name);
        else playground.filters.delete(name);
        paint();
      });
      return field(name, box);
    });
    const pause = doc.createElement('input');
    pause.type = 'checkbox';
    pause.addEventListener('change', () => (playground.paused = pause.checked));
    panel.append(
      field('Method', method),
      field('Arguments', args),
      button('Run', async () => {
        log(await playground.run(method.value as PlaygroundMethod, args.value));
      }),
      ...filters,
      field('Pause recording', pause),
      button('Export snippet', () => log(playground.snippet())),
      button('Reset', () => {
        playground.reset();
        log('Reset.');
      }),
      timeline,
      state,
    );
    accordion.after(panel);
    paint();
    accordion.addEventListener('war-expanded-change', paint);
  },
});

function option(name: string): HTMLOptionElement {
  const element = document.createElement('option');
  element.value = name;
  element.textContent = name;
  return element;
}
