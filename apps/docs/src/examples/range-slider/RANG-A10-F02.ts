import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F02',
  'React integration',
  'The React wrapper mounts and its state follows onChange.',
  {
    attributes: [['label', 'React below']],
    setup: async ({ stage, el }) => {
      const [{ WarRangeSlider }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      function App() {
        const [value, setValue] = React.useState('20,80');
        return React.createElement(
          'div',
          null,
          React.createElement(WarRangeSlider, {
            label: 'React range',
            onChange: (event: Event) =>
              setValue(
                String((event as CustomEvent<{ value: unknown }>).detail.value),
              ),
          }),
          React.createElement('p', null, `React state: ${value}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarRangeSlider }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nfunction App() {\n  const [value, setValue] = React.useState('20,80');\n  return React.createElement('div', null, React.createElement(WarRangeSlider, { label: 'React range', onChange: (event: Event) => setValue(String((event as CustomEvent<{ value: unknown }>).detail.value)) }), React.createElement('p', null, `React state: ${value}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
