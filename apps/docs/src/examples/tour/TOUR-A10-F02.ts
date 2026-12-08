import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F02',
  'React integration',
  'The React wrapper mounts and state follows onStepChange.',
  {
    setup: async ({ stage, el }) => {
      const [{ WarTour }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const host = el('div');
      stage.append(host);
      const data = [
        { title: 'Inside a framework', text: 'Press Next.' },
        { title: 'Second step' },
      ];
      function App() {
        const [seen, setSeen] = React.useState('nothing yet');
        return React.createElement(
          'div',
          null,
          React.createElement(WarTour, {
            steps: data,
            mode: 'inline',
            opened: true,
            onStepChange: (event: Event) =>
              setSeen(
                JSON.stringify((event as CustomEvent).detail).slice(0, 60),
              ),
          }),
          React.createElement('p', null, `React state: ${seen}`),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarTour }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\nconst host = el('div');\nstage.append(host);\nconst data = [{ title: 'Inside a framework', text: 'Press Next.' }, { title: 'Second step' }];\nfunction App() {\n  const [seen, setSeen] = React.useState('nothing yet');\n  return React.createElement('div', null, React.createElement(WarTour, { steps: data, mode: 'inline', opened: true, onStepChange: (event: Event) => setSeen(JSON.stringify((event as CustomEvent).detail).slice(0, 60)) }), React.createElement('p', null, `React state: ${seen}`));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
