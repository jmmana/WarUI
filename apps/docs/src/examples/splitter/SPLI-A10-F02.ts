import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F02',
  'React integration',
  'The React wrapper renders panes and state follows onResizeEnd.',
  {
    setup: async ({ s, stage, button, el }) => {
      const [{ WarSplitter }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      s.remove();
      const host = el('div');
      stage.append(host);
      function App() {
        const ref = React.useRef<
          HTMLElement & { nudge(d: number, by: number): boolean }
        >(null);
        const [moves, setMoves] = React.useState(0);
        return React.createElement(
          'div',
          null,
          React.createElement(WarSplitter, {
            ref: ref as never,
            panes: [
              { title: 'One', text: 'First pane' },
              { title: 'Two', text: 'Second pane' },
            ],
            onResizeEnd: () => setMoves((n) => n + 1),
          }),
          React.createElement(
            'button',
            { type: 'button', onClick: () => ref.current?.nudge(0, 40) },
            'Move',
          ),
          React.createElement('p', null, `React state: ${moves} moves`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarSplitter }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\nfunction App() {\n  const ref = React.useRef<HTMLElement & { nudge(d: number, by: number): boolean }>(null);\n  const [moves, setMoves] = React.useState(0);\n  return React.createElement('div', null,\n    React.createElement(WarSplitter, { ref: ref as never, panes: [{ title: 'One', text: 'First pane' }, { title: 'Two', text: 'Second pane' }], onResizeEnd: () => setMoves((n) => n + 1) }),\n    React.createElement('button', { type: 'button', onClick: () => ref.current?.nudge(0, 40) }, 'Move'),\n    React.createElement('p', null, `React state: ${moves} moves`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
