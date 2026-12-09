import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F02',
  'React integration',
  'The React wrapper mounts and React state follows its events.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarSignaturePad }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      stage.replaceChildren();
      const host = el('div');
      stage.append(host);
      function App() {
        const [count, setCount] = React.useState(0);
        return React.createElement(
          'div',
          null,
          React.createElement(WarSignaturePad, {
            label: 'Framework pad',
            onChange: () => setCount((n) => n + 1),
          } as never),
          React.createElement('p', null, `React state: ${count} events`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarSignaturePad }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nstage.replaceChildren();\nconst host = el('div');\nstage.append(host);\nfunction App() {\n  const [count, setCount] = React.useState(0);\n  return React.createElement('div', null,\n    React.createElement(WarSignaturePad, { label: 'Framework pad', onChange: () => setCount((n) => n + 1) } as never),\n    React.createElement('p', null, `React state: ${count} events`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
