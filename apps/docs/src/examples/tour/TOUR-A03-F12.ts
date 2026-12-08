import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F12',
  'Tour events and hooks',
  'Start, step and end events carry data and cause; before-step can cancel or delay.',
  {
    setup: ({ s, log, button, show }) => {
      for (const type of ['war-tour-start', 'war-before-step'])
        s.addEventListener(type, () => log(type));
      button('Block step 2', () =>
        s.addEventListener('war-before-step', (event) => {
          if ((event as CustomEvent<{ index: number }>).detail.index === 1)
            event.preventDefault();
        }),
      );
      button('Delay steps', () =>
        s.addEventListener('war-before-step', (event) =>
          (
            event as CustomEvent<{ wait(p: Promise<unknown>): void }>
          ).detail.wait(new Promise((done) => setTimeout(done, 800))),
        ),
      );
      show();
      button('Next', () => s.next());
    },
    code: "for (const type of ['war-tour-start', 'war-before-step']) s.addEventListener(type, () => log(type));\nbutton('Block step 2', () => s.addEventListener('war-before-step', (event) => { if ((event as CustomEvent<{ index: number }>).detail.index === 1) event.preventDefault(); }));\nbutton('Delay steps', () => s.addEventListener('war-before-step', (event) => (event as CustomEvent<{ wait(p: Promise<unknown>): void }>).detail.wait(new Promise((done) => setTimeout(done, 800)))));\nshow();\nbutton('Next', () => s.next());",
  },
);
