import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F02',
  'React integration',
  'The React wrapper mounts and its state follows onChange.',
  {
    setup: async ({ d, stage, el }) => {
      const [{ WarAnchor }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div', '', { style: 'order:3' });
      stage.append(host);
      const box = d.container as HTMLElement;
      const items = [
        { id: 'usage', label: 'Usage' },
        { id: 'reference', label: 'Reference' },
      ];
      function App() {
        const [active, setActive] = React.useState('');
        return React.createElement(
          'div',
          null,
          React.createElement(WarAnchor, {
            label: 'React list',
            items,
            container: box,
            onChange: (event: Event) =>
              setActive((event as CustomEvent<{ value: string }>).detail.value),
          }),
          React.createElement('p', null, `React state: ${active}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarAnchor }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div', '', { style: 'order:3' });\nstage.append(host);\nconst box = d.container as HTMLElement;\nconst items = [{ id: 'usage', label: 'Usage' }, { id: 'reference', label: 'Reference' }];\nfunction App() {\n  const [active, setActive] = React.useState('');\n  return React.createElement('div', null,\n    React.createElement(WarAnchor, { label: 'React list', items, container: box, onChange: (event: Event) => setActive((event as CustomEvent<{ value: string }>).detail.value) }),\n    React.createElement('p', null, `React state: ${active}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
