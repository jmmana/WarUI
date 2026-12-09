import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F20',
  'Deep Linking via Router Adapter Hooks',
  'A router adapter reads and writes the current step.',
  {
    setup: ({ log, button, make }) => {
      let url = 'pay';
      let notify = () => {};
      const other = make();
      other.router = {
        read: () => url,
        write: (slug, mode) => {
          url = slug;
          log(`${mode} /wizard/${slug}`);
        },
        subscribe: (listener) => {
          notify = listener;
          return () => {};
        },
      };
      button('Next', () => other.next());
      button('Browser goes to /wizard/cart', async () => {
        url = 'cart';
        notify();
        await new Promise((done) => setTimeout(done, 40));
        log(other.getState().id);
      });
    },
    code: "let url = 'pay';\nlet notify = () => {};\nconst other = make();\nother.router = { read: () => url, write: (slug, mode) => { url = slug; log(`${mode} /wizard/${slug}`); }, subscribe: (listener) => { notify = listener; return () => {}; } };\nbutton('Next', () => other.next());\nbutton('Browser goes to /wizard/cart', async () => { url = 'cart'; notify(); await new Promise((done) => setTimeout(done, 40)); log(other.getState().id); });",
  },
);
