import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F02',
  'React 18 & 19 component (<WarSplitButton>) with typed callbacks & JSX slots',
  'The React component mounts with typed callbacks.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarSplitButton }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      const items = [{ id: 'publish', label: 'Publish' }];
      function App() {
        const [last, setLast] = React.useState('');
        return React.createElement(
          'div',
          null,
          React.createElement(WarSplitButton, {
            label: 'React split',
            items,
            onClick: () => setLast('primary'),
            onSelect: (event: Event) =>
              setLast((event as CustomEvent<{ id: string }>).detail.id),
          }),
          React.createElement('p', null, `React state: ${last}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarSplitButton }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nconst items = [{ id: 'publish', label: 'Publish' }];\nfunction App() {\n  const [last, setLast] = React.useState('');\n  return React.createElement('div', null,\n    React.createElement(WarSplitButton, { label: 'React split', items, onClick: () => setLast('primary'), onSelect: (event: Event) => setLast((event as CustomEvent<{ id: string }>).detail.id) }),\n    React.createElement('p', null, `React state: ${last}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
