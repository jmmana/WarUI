import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F04',
  'Lazy and async content',
  'Content loads on first open and is cached; Refresh loads it again.',
  {
    setup: ({ pop, button }) => {
      let calls = 0;
      pop.loadContent = () =>
        new Promise((done) =>
          setTimeout(() => done(`Loaded ${++calls} time(s)`), 700),
        );
      button('refresh()', () => {
        void pop.show().then(() => pop.refresh());
      });
    },
    code: "let calls = 0;\npop.loadContent = () => new Promise((done) => setTimeout(() => done(`Loaded ${++calls} time(s)`), 700));\nbutton('refresh()', () => { void pop.show().then(() => pop.refresh()); });",
  },
);
