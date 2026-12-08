import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F02',
  'React integration',
  'The React wrapper mounts and its state follows onChange.',
  {
    attributes: [['label', 'React below']],
    setup: async ({ stage, el }) => {
      const [{ WarInputGroup }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      function App() {
        const [value, setValue] = React.useState('');
        return React.createElement(
          'div',
          null,
          React.createElement(WarInputGroup, {
            label: 'React field',
            onChange: (event: Event) =>
              setValue((event as CustomEvent<{ value: string }>).detail.value),
          }),
          React.createElement('p', null, `React state: ${value}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarInputGroup }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nfunction App() { const [value, setValue] = React.useState(''); return React.createElement('div', null, React.createElement(WarInputGroup, { label: 'React field', onChange: (event: Event) => setValue((event as CustomEvent<{ value: string }>).detail.value) }), React.createElement('p', null, `React state: ${value}`)); }\ncreateRoot(host).render(React.createElement(App));",
  },
);
