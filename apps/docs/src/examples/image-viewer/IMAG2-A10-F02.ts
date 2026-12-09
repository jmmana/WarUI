import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A10-F02',
  'React integration',
  'The React wrapper mounts and React state follows its events.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarImageViewer }, React, { createRoot }] = await Promise.all([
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
          React.createElement(WarImageViewer, {
            label: 'Framework viewer',
            items: [
              {
                src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22teal%22/%3E%3C/svg%3E',
                alt: 'One',
              },
              {
                src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22orange%22/%3E%3C/svg%3E',
                alt: 'Two',
              },
            ],
            onChange: () => setCount((n) => n + 1),
          } as never),
          React.createElement('p', null, `React state: ${count} events`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarImageViewer }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nstage.replaceChildren();\nconst host = el('div');\nstage.append(host);\nfunction App() {\n  const [count, setCount] = React.useState(0);\n  return React.createElement('div', null,\n    React.createElement(WarImageViewer, { label: 'Framework viewer', items: [{ src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22teal%22/%3E%3C/svg%3E', alt: 'One' }, { src: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22orange%22/%3E%3C/svg%3E', alt: 'Two' }], onChange: () => setCount((n) => n + 1) } as never),\n    React.createElement('p', null, `React state: ${count} events`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
