import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F02',
  'React integration',
  'The React wrapper mounts and its state follows onSelect.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarDropdownButton }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      const items = [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ];
      function App() {
        const [chosen, setChosen] = React.useState('');
        return React.createElement(
          'div',
          null,
          React.createElement(WarDropdownButton, {
            label: 'React menu',
            items,
            onSelect: (event: Event) =>
              setChosen((event as CustomEvent<{ id: string }>).detail.id),
          }),
          React.createElement('p', null, `React state: ${chosen}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarDropdownButton }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nconst items = [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }];\nfunction App() {\n  const [chosen, setChosen] = React.useState('');\n  return React.createElement('div', null,\n    React.createElement(WarDropdownButton, { label: 'React menu', items, onSelect: (event: Event) => setChosen((event as CustomEvent<{ id: string }>).detail.id) }),\n    React.createElement('p', null, `React state: ${chosen}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
