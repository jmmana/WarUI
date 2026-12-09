import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F03',
  'React useCarousel() hook & synchronized dual-carousel controller',
  'Two React carousels stay in step through syncWith and a ref. There is no useCarousel hook.',
  {
    setup: async ({ s, stage, button, el }) => {
      const [{ WarCarousel }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      s.remove();
      const host = el('div');
      stage.append(host);
      const slides = () =>
        ['One', 'Two', 'Three'].map((name) =>
          React.createElement(
            'div',
            { key: name, style: { padding: '1rem', border: '1px solid' } },
            name,
          ),
        );
      function App() {
        const main = React.useRef<HTMLElement & { next(): boolean }>(null);
        const [leader, setLeader] = React.useState<HTMLElement | null>(null);
        React.useEffect(() => setLeader(main.current), []);
        return React.createElement(
          'div',
          null,
          React.createElement(
            WarCarousel,
            { ref: main as never, label: 'Main' },
            ...slides(),
          ),
          React.createElement(
            WarCarousel,
            { label: 'Follower', syncWith: leader },
            ...slides(),
          ),
          React.createElement(
            'button',
            { type: 'button', onClick: () => main.current?.next() },
            'Next on both',
          ),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarCarousel }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\nconst slides = () => ['One', 'Two', 'Three'].map((name) => React.createElement('div', { key: name, style: { padding: '1rem', border: '1px solid' } }, name));\nfunction App() {\n  const main = React.useRef<HTMLElement & { next(): boolean }>(null);\n  const [leader, setLeader] = React.useState<HTMLElement | null>(null);\n  React.useEffect(() => setLeader(main.current), []);\n  return React.createElement('div', null,\n    React.createElement(WarCarousel, { ref: main as never, label: 'Main' }, ...slides()),\n    React.createElement(WarCarousel, { label: 'Follower', syncWith: leader }, ...slides()),\n    React.createElement('button', { type: 'button', onClick: () => main.current?.next() }, 'Next on both'));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
