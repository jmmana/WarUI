import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F02',
  'React integration',
  'The React wrapper mounts and its state follows onChange.',
  {
    attributes: [['label', 'React below']],
    setup: async ({ stage, el }) => {
      const [{ WarListBox }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      const items = ['One', 'Two', 'Three'];
      function App() {
        const [value, setValue] = React.useState('');
        return React.createElement(
          'div',
          null,
          React.createElement(WarListBox, {
            label: 'React list',
            items,
            onChange: (event: Event) =>
              setValue(
                (event as CustomEvent<{ value: string[] }>).detail.value.join(),
              ),
          }),
          React.createElement('p', null, `React state: ${value}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarListBox }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nconst items = ['One', 'Two', 'Three'];\nfunction App() {\n  const [value, setValue] = React.useState('');\n  return React.createElement('div', null, React.createElement(WarListBox, { label: 'React list', items, onChange: (event: Event) => setValue((event as CustomEvent<{ value: string[] }>).detail.value.join()) }), React.createElement('p', null, `React state: ${value}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
