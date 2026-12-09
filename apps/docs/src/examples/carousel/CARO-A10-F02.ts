import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F02',
  'React 18 & 19 component (<WarCarousel>, <WarCarouselItem>) with controlled activeIndex',
  'The React wrapper is controlled through activeIndex and onSlideChange. Slides are plain children; there is no WarCarouselItem.',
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
      function App() {
        const [index, setIndex] = React.useState(1);
        return React.createElement(
          'div',
          null,
          React.createElement(
            WarCarousel,
            {
              label: 'React',
              activeIndex: index,
              onSlideChange: (event: Event) =>
                setIndex(
                  (event as CustomEvent<{ index: number }>).detail.index,
                ),
            },
            ...['One', 'Two', 'Three'].map((name) =>
              React.createElement(
                'div',
                { key: name, style: { padding: '2rem', border: '1px solid' } },
                name,
              ),
            ),
          ),
          React.createElement(
            'button',
            { type: 'button', onClick: () => setIndex((index + 1) % 3) },
            'Set from React state',
          ),
          React.createElement('p', null, `React state: ${index}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarCarousel }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\nfunction App() {\n  const [index, setIndex] = React.useState(1);\n  return React.createElement('div', null,\n    React.createElement(WarCarousel, { label: 'React', activeIndex: index, onSlideChange: (event: Event) => setIndex((event as CustomEvent<{ index: number }>).detail.index) },\n      ...['One', 'Two', 'Three'].map((name) => React.createElement('div', { key: name, style: { padding: '2rem', border: '1px solid' } }, name))),\n    React.createElement('button', { type: 'button', onClick: () => setIndex((index + 1) % 3) }, 'Set from React state'),\n    React.createElement('p', null, `React state: ${index}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
