import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F02',
  'React Adapter: Controlled and Uncontrolled activeStep',
  'The React wrapper can be bound to state or left alone.',
  {
    setup: async ({ s, stage, button, el }) => {
      const [{ WarStepper }, React, { createRoot }] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      s.remove();
      const host = el('div');
      stage.append(host);
      function App() {
        const [index, setIndex] = React.useState(0);
        return React.createElement(
          'div',
          null,
          React.createElement(WarStepper, {
            steps: [
              { id: 'a', label: 'One', content: 'First' },
              { id: 'b', label: 'Two', content: 'Second' },
            ],
            activeStep: index,
            onStepChange: (event: Event) =>
              setIndex((event as CustomEvent<{ to: number }>).detail.to),
          }),
          React.createElement(
            'button',
            { type: 'button', onClick: () => setIndex(1 - index) },
            'Set from state',
          ),
          React.createElement('p', null, `React state: ${index}`),
          React.createElement(WarStepper, {
            steps: [
              { id: 'a', label: 'One', content: 'First' },
              { id: 'b', label: 'Two', content: 'Second' },
            ],
            actions: true,
          }),
        );
      }
      createRoot(host).render(React.createElement(App));
    },
    code: "const [{ WarStepper }, React, { createRoot }] = await Promise.all([import('@warlockcode/warui-react'), import('react'), import('react-dom/client')]);\ns.remove();\nconst host = el('div');\nstage.append(host);\nfunction App() {\n  const [index, setIndex] = React.useState(0);\n  return React.createElement('div', null,\n    React.createElement(WarStepper, { steps: [{ id: 'a', label: 'One', content: 'First' }, { id: 'b', label: 'Two', content: 'Second' }], activeStep: index, onStepChange: (event: Event) => setIndex((event as CustomEvent<{ to: number }>).detail.to) }),\n    React.createElement('button', { type: 'button', onClick: () => setIndex(1 - index) }, 'Set from state'),\n    React.createElement('p', null, `React state: ${index}`),\n    React.createElement(WarStepper, { steps: [{ id: 'a', label: 'One', content: 'First' }, { id: 'b', label: 'Two', content: 'Second' }], actions: true }));\n}\ncreateRoot(host).render(React.createElement(App));",
  },
);
