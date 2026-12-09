import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F09',
  'Data adapters',
  'Flat rows, API responses and nested objects show the same popover through reusable adapters that convert both ways.',
  {
    attributes: [['pattern', 'menu']],
    setup: ({ pop, stage, el, button, log }) => {
      const raw = {
        flat: [
          { id: 'h', name: 'Team', note: 'Legacy rows' },
          { id: 'a', name: 'Ana' },
          { id: 'b', name: 'Bo' },
        ],
        api: {
          data: {
            title: 'Team',
            body: 'API response',
            links: [
              { key: 'a', text: 'Ana' },
              { key: 'b', text: 'Bo' },
            ],
          },
        },
        nested: { title: 'Team', sections: { a: 'Ana', b: 'Bo' } },
      } as const;
      const pick = el('select', '', {
        'aria-label': 'Adapter',
      }) as HTMLSelectElement;
      for (const name of Object.keys(raw))
        pick.append(el('option', name, { value: name }));
      const apply = () => {
        const name = pick.value as keyof typeof raw;
        pop.dataAdapter = name;
        pop.rawData = raw[name];
        void pop.updateComplete.then(() =>
          log(
            `${name}: heading "${pop.heading}", ${pop.items?.length} items; back to source: ${JSON.stringify(pop.toSource()).slice(0, 70)}`,
          ),
        );
      };
      pick.addEventListener('change', apply);
      stage.append(pick);
      apply();
    },
    code: "pop.dataAdapter = 'api'; // or a custom { toModel, fromModel }\\npop.rawData = { data: { title: 'Team', body: '...', links: [] } };\\nconst source = pop.toSource();",
  },
);
