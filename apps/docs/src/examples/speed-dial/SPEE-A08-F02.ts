import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F02',
  'React 18 & React 19 wrapper (@warui/react WarSpeedDial)',
  'The React wrapper mounts and its state follows onSelect.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarSpeedDial }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div', '', { style: 'margin-block-start:10rem' });
      stage.append(host);
      const actions = [
        { id: 'one', label: 'One', icon: '1' },
        { id: 'two', label: 'Two', icon: '2' },
      ];
      function App() {
        const [chosen, setChosen] = React.useState('');
        return React.createElement(
          'div',
          null,
          React.createElement(WarSpeedDial, {
            label: 'React dial',
            icon: '+',
            actions,
            onSelect: (event: Event) =>
              setChosen((event as CustomEvent<{ id: string }>).detail.id),
          }),
          React.createElement('p', null, `React state: ${chosen}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarSpeedDial }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div', '', { style: 'margin-block-start:10rem' });\nstage.append(host);\nconst actions = [{ id: 'one', label: 'One', icon: '1' }, { id: 'two', label: 'Two', icon: '2' }];\nfunction App() {\n  const [chosen, setChosen] = React.useState('');\n  return React.createElement('div', null,\n    React.createElement(WarSpeedDial, { label: 'React dial', icon: '+', actions, onSelect: (event: Event) => setChosen((event as CustomEvent<{ id: string }>).detail.id) }),\n    React.createElement('p', null, `React state: ${chosen}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
