import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F02',
  'React integration',
  'The React wrapper mounts and state follows onChange.',
  {
    setup: async ({ s, stage, el }) => {
      const [{ WarLightbox }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      const items = s.items;
      function App() {
        const [index, setIndex] = React.useState(0);
        const [opened, setOpened] = React.useState(false);
        return React.createElement(
          'div',
          null,
          React.createElement(
            'button',
            { type: 'button', onClick: () => setOpened(true) },
            'Open React viewer',
          ),
          React.createElement(WarLightbox, {
            items,
            mode: 'dock',
            opened,
            onClose: () => setOpened(false),
            onChange: (event: Event) =>
              setIndex((event as CustomEvent<{ index: number }>).detail.index),
          }),
          React.createElement('p', null, `React state: slide ${index + 1}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarLightbox }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nconst items = s.items;\nfunction App() {\n  const [index, setIndex] = React.useState(0);\n  const [opened, setOpened] = React.useState(false);\n  return React.createElement('div', null, React.createElement('button', { type: 'button', onClick: () => setOpened(true) }, 'Open React viewer'), React.createElement(WarLightbox, { items, mode: 'dock', opened, onClose: () => setOpened(false), onChange: (event: Event) => setIndex((event as CustomEvent<{ index: number }>).detail.index) }), React.createElement('p', null, `React state: slide ${index + 1}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
