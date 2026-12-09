import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F05',
  'Blazor integration',
  'Model values and render fragments bind without manual interop: the model panel shows what the popover renders.',
  {
    attributes: [],
    setup: ({ pop, stage, el, button, log }) => {
      pop.template = (data) => `Hello ${(data as { name: string }).name}`;
      pop.data = { name: 'Blazor' };
      const out = el('output', 'Model.Name = Blazor');
      stage.append(out);
      button('@bind-Name = "Razor"', () => {
        pop.data = { name: 'Razor' };
        void pop.updateComplete.then(
          () => (out.textContent = 'Model.Name = Razor'),
        );
      });
    },
    code: 'pop.template = (data) => `Hello ${data.name}`; // RenderFragment<T>\\npop.data = model;',
  },
);
